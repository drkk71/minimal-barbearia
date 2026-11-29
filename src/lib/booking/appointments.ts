import type { AppointmentStatus, Prisma } from "@prisma/client";
import { prisma } from "@/lib/prisma";
import { isRangeAvailable } from "./availability";
import { assertCanManageBarber, getOwnBarberId, getShopSettings, isStaff, TX_OPTIONS, type Actor, type Db } from "./context";
import { BookingError, isOverlapViolation } from "./errors";
import { assertPackageValidForReschedule, consumeLockedPackage, lockUsablePackage, refundAppointmentCredit } from "./packages";
import { quoteServices } from "./pricing";
import { assertBookableStart, assertCancellable, assertWithinBookingHorizon, MINUTE_MS } from "./time";

export type CreateAppointmentInput = {
  barberId: string | "any";
  serviceIds: string[];
  startAt: Date;
  clientId?: string | null;
  guestName?: string | null;
  guestPhone?: string | null;
  clientPackageId?: string | null;
  notes?: string | null;
};

const appointmentInclude = {
  services: { select: { serviceId: true, serviceNameSnapshot: true, priceCentsSnapshot: true, durationMinutesSnapshot: true } },
  barber: { select: { id: true, slug: true, displayName: true } },
  client: { select: { id: true, name: true, email: true, phone: true } },
} satisfies Prisma.AppointmentInclude;

/** Locks BarberProfile rows in ascending id order (deterministic → no deadlock between "any" bookings). */
async function lockBarbers(tx: Db, barberIds: string[]) {
  const ids = [...new Set(barberIds)].sort();
  const rows = await tx.$queryRaw<{ id: string }[]>`SELECT id FROM "BarberProfile" WHERE id = ANY(${ids}::text[]) ORDER BY id FOR UPDATE`;
  return new Set(rows.map((r) => r.id));
}

/** Lock order across the engine: Appointment → BarberProfile → ClientPackage (acyclic). */
async function lockAppointment(tx: Db, id: string) {
  const rows = await tx.$queryRaw<{ id: string }[]>`SELECT id FROM "Appointment" WHERE id = ${id} FOR UPDATE`;
  if (rows.length === 0) throw new BookingError("NOT_FOUND", "Agendamento não encontrado.");
  return tx.appointment.findUniqueOrThrow({ where: { id } });
}

/** Candidate barbers in preference order (sortOrder, id). Staff BARBER is restricted to their own agenda. */
async function candidateBarbers(tx: Db, actor: Actor, barberId: string | "any") {
  if (barberId === "any") {
    if (actor.role === "BARBER") throw new BookingError("FORBIDDEN", "Barbeiros só agendam na própria agenda.");
    return tx.barberProfile.findMany({ where: { isActive: true }, orderBy: [{ sortOrder: "asc" }, { id: "asc" }], select: { id: true } });
  }
  if (actor.role === "BARBER") await assertCanManageBarber(tx, actor, barberId);
  const barber = await tx.barberProfile.findUnique({ where: { id: barberId }, select: { id: true, isActive: true } });
  if (!barber) throw new BookingError("NOT_FOUND", "Barbeiro não encontrado.");
  if (!barber.isActive) throw new BookingError("SLOT_UNAVAILABLE", "Barbeiro indisponível.");
  return [{ id: barber.id }];
}

async function withOverlapGuard<T>(run: () => Promise<T>): Promise<T> {
  try {
    return await run();
  } catch (error) {
    if (error instanceof BookingError) throw error;
    if (isOverlapViolation(error)) throw new BookingError("SLOT_UNAVAILABLE", "Este horário acabou de ser reservado.");
    throw error;
  }
}

/**
 * Atomic booking: lock barber row(s) FOR UPDATE, revalidate availability inside the transaction,
 * write Appointment + AppointmentService snapshots, consume a package credit if requested.
 * The `appointment_no_overlap` exclusion constraint is the last line of defence (23P01 → SLOT_UNAVAILABLE).
 */
export async function createAppointment(actor: Actor, input: CreateAppointmentInput, now: Date = new Date()) {
  let clientId: string | null;
  if (actor.role === "CLIENT") {
    if ((input.clientId && input.clientId !== actor.id) || input.guestName || input.guestPhone)
      throw new BookingError("FORBIDDEN", "Clientes só agendam para si mesmos.");
    clientId = actor.id;
  } else {
    clientId = input.clientId ?? null;
    if (!clientId && !input.guestName?.trim()) throw new BookingError("INVALID_INPUT", "Informe o cliente ou o nome do cliente de balcão.");
  }
  if (input.clientPackageId && !clientId) throw new BookingError("INVALID_INPUT", "Pacotes exigem um cliente cadastrado.");

  return withOverlapGuard(() => prisma.$transaction(async (tx) => {
    const settings = await getShopSettings(tx);
    if (clientId && actor.role !== "CLIENT") {
      // Staff booking for a registered client: the recipient must exist AND be a CLIENT (never ADMIN/BARBER).
      const recipient = await tx.user.findUnique({ where: { id: clientId }, select: { id: true, role: true } });
      if (!recipient) throw new BookingError("NOT_FOUND", "Cliente não encontrado.");
      if (recipient.role !== "CLIENT") throw new BookingError("INVALID_INPUT", "O agendamento só pode ser feito para um cliente.");
    }
    const quote = await quoteServices(tx, input.serviceIds, input.startAt, now);
    const startAt = input.startAt;
    const endAt = new Date(startAt.getTime() + quote.totalDurationMinutes * MINUTE_MS);
    assertBookableStart(startAt, now, settings.minBookingLeadMinutes);
    assertWithinBookingHorizon(startAt, now);

    const candidates = await candidateBarbers(tx, actor, input.barberId);
    const locked = await lockBarbers(tx, candidates.map((c) => c.id));
    let chosen: string | null = null;
    for (const { id } of candidates) {
      if (!locked.has(id)) continue;
      if (await isRangeAvailable(tx, { barberId: id, startAt, endAt, timeZone: settings.timezone,
        intervalMinutes: settings.slotIntervalMinutes, enforceGrid: !isStaff(actor) })) { chosen = id; break; }
    }
    if (!chosen) throw new BookingError("SLOT_UNAVAILABLE", "Horário indisponível.");

    const pkg = input.clientPackageId
      ? await lockUsablePackage(tx, { clientPackageId: input.clientPackageId, clientId: clientId!, serviceIds: input.serviceIds, startAt, now })
      : null;
    // The package credit covers its service line in full; other lines keep their (promotional) price.
    const lines = quote.lines.map((l) => ({ ...l, priceCents: pkg && l.serviceId === pkg.packageServiceId ? 0 : l.priceCents }));

    const appointment = await tx.appointment.create({
      data: {
        barberId: chosen, clientId, guestName: clientId ? null : input.guestName!.trim(), guestPhone: input.guestPhone ?? null,
        clientPackageId: pkg?.id ?? null, startAt, endAt, totalDurationMinutes: quote.totalDurationMinutes,
        totalPriceCents: lines.reduce((sum, l) => sum + l.priceCents, 0), status: "CONFIRMED",
        notes: input.notes ?? null, createdBy: actor.id,
        services: { create: lines.map((l) => ({ serviceId: l.serviceId, serviceNameSnapshot: l.name,
          priceCentsSnapshot: l.priceCents, durationMinutesSnapshot: l.durationMinutes })) },
      },
    });
    if (pkg) await consumeLockedPackage(tx, pkg, { appointmentId: appointment.id, actorUserId: actor.id, now });
    return tx.appointment.findUniqueOrThrow({ where: { id: appointment.id }, include: appointmentInclude });
  }, TX_OPTIONS));
}

/** Owner (client), the agenda's barber, or ADMIN. */
async function assertCanTouch(tx: Db, actor: Actor, appointment: { clientId: string | null; barberId: string }) {
  if (actor.role === "ADMIN") return;
  if (actor.role === "CLIENT" && appointment.clientId === actor.id) return;
  if (actor.role === "BARBER" && (await getOwnBarberId(tx, actor)) === appointment.barberId) return;
  throw new BookingError("FORBIDDEN", "Sem permissão para este agendamento.");
}

/** Atomic reschedule: conflict check excludes only the appointment itself; duration is preserved. */
export async function rescheduleAppointment(actor: Actor, appointmentId: string, input: { startAt: Date; barberId?: string | "any" }, now: Date = new Date()) {
  return withOverlapGuard(() => prisma.$transaction(async (tx) => {
    const settings = await getShopSettings(tx);
    const current = await lockAppointment(tx, appointmentId);
    await assertCanTouch(tx, actor, current);
    if (current.status !== "CONFIRMED") throw new BookingError("INVALID_TRANSITION", "Só agendamentos confirmados podem ser remarcados.");
    if (actor.role === "CLIENT") assertCancellable(current.startAt, now, settings.minCancelLeadMinutes);
    assertBookableStart(input.startAt, now, settings.minBookingLeadMinutes);
    assertWithinBookingHorizon(input.startAt, now);

    const target = input.barberId ?? current.barberId;
    const candidates = await candidateBarbers(tx, actor, target);
    const locked = await lockBarbers(tx, candidates.map((c) => c.id));
    const endAt = new Date(input.startAt.getTime() + current.totalDurationMinutes * MINUTE_MS);
    let chosen: string | null = null;
    for (const { id } of candidates) {
      if (!locked.has(id)) continue;
      if (await isRangeAvailable(tx, { barberId: id, startAt: input.startAt, endAt, timeZone: settings.timezone,
        intervalMinutes: settings.slotIntervalMinutes, enforceGrid: !isStaff(actor), excludeAppointmentId: current.id })) { chosen = id; break; }
    }
    if (!chosen) throw new BookingError("SLOT_UNAVAILABLE", "Horário indisponível.");
    // Lock order Appointment → BarberProfile → ClientPackage: the paying package must still be valid at the new start.
    if (current.clientPackageId != null)
      await assertPackageValidForReschedule(tx, { clientPackageId: current.clientPackageId, startAt: input.startAt, now });
    return tx.appointment.update({ where: { id: current.id }, data: { barberId: chosen, startAt: input.startAt, endAt }, include: appointmentInclude });
  }, TX_OPTIONS));
}

/** Cancels (frees the slot via the constraint's status filter) and refunds a consumed package credit. */
export async function cancelAppointment(actor: Actor, appointmentId: string, input: { reason?: string | null } = {}, now: Date = new Date()) {
  return prisma.$transaction(async (tx) => {
    const settings = await getShopSettings(tx);
    const current = await lockAppointment(tx, appointmentId);
    await assertCanTouch(tx, actor, current);
    const allowed: AppointmentStatus[] = actor.role === "CLIENT" ? ["CONFIRMED"] : ["CONFIRMED", "IN_PROGRESS"];
    if (!allowed.includes(current.status)) throw new BookingError("INVALID_TRANSITION", "Este agendamento não pode ser cancelado.");
    if (actor.role === "CLIENT") assertCancellable(current.startAt, now, settings.minCancelLeadMinutes);
    const updated = await tx.appointment.update({ where: { id: current.id }, include: appointmentInclude,
      data: { status: "CANCELLED", notes: input.reason ? [current.notes, `Cancelado: ${input.reason}`].filter(Boolean).join("\n") : current.notes } });
    const creditRefunded = await refundAppointmentCredit(tx, { appointmentId: current.id, clientPackageId: current.clientPackageId, actorUserId: actor.id, now });
    return { appointment: updated, creditRefunded };
  }, TX_OPTIONS);
}

const TRANSITIONS: Record<AppointmentStatus, AppointmentStatus[]> = {
  CONFIRMED: ["IN_PROGRESS", "COMPLETED", "NO_SHOW", "CANCELLED"],
  IN_PROGRESS: ["COMPLETED", "CANCELLED"],
  COMPLETED: [], NO_SHOW: [], CANCELLED: [],
};

export function canTransition(from: AppointmentStatus, to: AppointmentStatus) {
  return TRANSITIONS[from].includes(to);
}

/** Staff-only one-tap status change (BARBER on own agenda, ADMIN anywhere). CANCELLED refunds credit. */
export async function updateAppointmentStatus(actor: Actor, appointmentId: string, status: AppointmentStatus, now: Date = new Date()) {
  if (!isStaff(actor)) throw new BookingError("FORBIDDEN", "Apenas a equipe altera o status do atendimento.");
  if (status === "CANCELLED") return (await cancelAppointment(actor, appointmentId, {}, now)).appointment;
  return prisma.$transaction(async (tx) => {
    const current = await lockAppointment(tx, appointmentId);
    await assertCanTouch(tx, actor, current);
    if (!canTransition(current.status, status)) throw new BookingError("INVALID_TRANSITION", `Transição ${current.status} → ${status} não permitida.`);
    return tx.appointment.update({ where: { id: current.id }, data: { status }, include: appointmentInclude });
  }, TX_OPTIONS);
}

export async function getAppointment(actor: Actor, appointmentId: string, db: Db = prisma) {
  const appointment = await db.appointment.findUnique({ where: { id: appointmentId }, include: appointmentInclude });
  if (!appointment) throw new BookingError("NOT_FOUND", "Agendamento não encontrado.");
  await assertCanTouch(db, actor, appointment);
  return appointment;
}

/** Scoped listing: CLIENT → own; BARBER → own agenda; ADMIN → all (optional barber filter). */
export async function listAppointments(actor: Actor, filter: { from?: Date; to?: Date; barberId?: string; status?: AppointmentStatus[] } = {}, db: Db = prisma) {
  const where: Prisma.AppointmentWhereInput = {
    ...(filter.from || filter.to ? { startAt: { ...(filter.from ? { gte: filter.from } : {}), ...(filter.to ? { lt: filter.to } : {}) } } : {}),
    ...(filter.status?.length ? { status: { in: filter.status } } : {}),
  };
  if (actor.role === "CLIENT") {
    if (filter.barberId) where.barberId = filter.barberId;
    where.clientId = actor.id;
  } else if (actor.role === "BARBER") {
    const own = await getOwnBarberId(db, actor);
    if (!own || (filter.barberId && filter.barberId !== own)) throw new BookingError("FORBIDDEN", "Barbeiros só veem a própria agenda.");
    where.barberId = own;
  } else if (filter.barberId) where.barberId = filter.barberId;
  return db.appointment.findMany({ where, include: appointmentInclude, orderBy: { startAt: "asc" } });
}
