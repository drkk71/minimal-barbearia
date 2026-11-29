import type { ClientPackage, ClientPackageStatus } from "@prisma/client";
import { prisma } from "@/lib/prisma";
import { assertAdmin, TX_OPTIONS, type Actor, type Db } from "./context";
import { BookingError } from "./errors";
import { DAY_MS } from "./time";

type LockedPackage = ClientPackage & { packageServiceId: string; packageName: string };

/** Status implied by a balance at `now` (CANCELLED is administrative and never derived). */
export function deriveStatus(remainingCredits: number, expiresAt: Date, now: Date): ClientPackageStatus {
  if (expiresAt.getTime() <= now.getTime()) return "EXPIRED";
  return remainingCredits <= 0 ? "EXHAUSTED" : "ACTIVE";
}

/** Persists EXPIRED for packages whose validity ended (lazy expiry; no cron needed). */
export async function expireStalePackages(db: Db = prisma, now: Date = new Date(), clientId?: string) {
  const res = await db.clientPackage.updateMany({
    where: { status: { in: ["ACTIVE", "EXHAUSTED"] }, expiresAt: { lte: now }, ...(clientId ? { clientId } : {}) },
    data: { status: "EXPIRED" },
  });
  return res.count;
}

/** SELECT ... FOR UPDATE on the ClientPackage row, so concurrent consumption is serialized. */
async function lockClientPackage(tx: Db, clientPackageId: string): Promise<LockedPackage> {
  const rows = await tx.$queryRaw<{ id: string }[]>`SELECT id FROM "ClientPackage" WHERE id = ${clientPackageId} FOR UPDATE`;
  if (rows.length === 0) throw new BookingError("NOT_FOUND", "Pacote do cliente não encontrado.");
  const pkg = await tx.clientPackage.findUniqueOrThrow({ where: { id: clientPackageId }, include: { package: true } });
  const { package: def, ...row } = pkg;
  return { ...row, packageServiceId: def.serviceId, packageName: def.name };
}

/**
 * Locks and validates a package for an appointment: ownership, ACTIVE, credits > 0, valid now and at
 * the appointment start, and the package's service is part of the selection. Returns the locked row and the covered service.
 */
export async function lockUsablePackage(tx: Db, args: { clientPackageId: string; clientId: string; serviceIds: string[]; startAt: Date; now: Date }) {
  const pkg = await lockClientPackage(tx, args.clientPackageId);
  if (pkg.clientId !== args.clientId) throw new BookingError("PACKAGE_NOT_OWNED", "Este pacote pertence a outro cliente.");
  if (pkg.expiresAt.getTime() <= args.now.getTime()) throw new BookingError("PACKAGE_EXPIRED", "Pacote expirado.");
  if (pkg.expiresAt.getTime() <= args.startAt.getTime())
    throw new BookingError("PACKAGE_EXPIRED", "A validade do pacote termina antes do horário escolhido.");
  if (pkg.status === "EXHAUSTED" || pkg.remainingCredits <= 0) throw new BookingError("PACKAGE_EXHAUSTED", "Pacote sem créditos.");
  if (pkg.status === "EXPIRED") throw new BookingError("PACKAGE_EXPIRED", "Pacote expirado.");
  if (pkg.status !== "ACTIVE") throw new BookingError("PACKAGE_INACTIVE", "Pacote inativo.");
  if (!args.serviceIds.includes(pkg.packageServiceId))
    throw new BookingError("PACKAGE_INCOMPATIBLE", `O pacote ${pkg.packageName} não cobre os serviços escolhidos.`);
  return pkg;
}

/**
 * Reschedule guard: locks the package that paid for an appointment (credit already consumed, so
 * balance is not rechecked) and rejects a new start at or after the package's validity end.
 */
export async function assertPackageValidForReschedule(tx: Db, args: { clientPackageId: string; startAt: Date; now: Date }) {
  const pkg = await lockClientPackage(tx, args.clientPackageId);
  if (pkg.status === "EXPIRED" || pkg.expiresAt.getTime() <= args.now.getTime()) throw new BookingError("PACKAGE_EXPIRED", "Pacote expirado.");
  if (pkg.expiresAt.getTime() <= args.startAt.getTime())
    throw new BookingError("PACKAGE_EXPIRED", "A validade do pacote termina antes do novo horário.");
  return pkg;
}

/** Decrements one credit of an already locked package and writes the audit log (delta −1). */
export async function consumeLockedPackage(tx: Db, pkg: LockedPackage, args: { appointmentId: string; actorUserId: string; now: Date }) {
  const remainingCredits = pkg.remainingCredits - 1;
  await tx.clientPackage.update({ where: { id: pkg.id },
    data: { remainingCredits, status: deriveStatus(remainingCredits, pkg.expiresAt, args.now) } });
  await tx.packageUsageLog.create({ data: { clientPackageId: pkg.id, appointmentId: args.appointmentId, delta: -1,
    reason: "Crédito utilizado no agendamento", actorUserId: args.actorUserId } });
  return remainingCredits;
}

/**
 * Returns the credit consumed by an appointment (delta +1) if its net usage is still negative.
 * Idempotent; reactivates the package unless it has expired.
 */
export async function refundAppointmentCredit(tx: Db, args: { appointmentId: string; clientPackageId: string | null; actorUserId: string; now: Date; reason?: string }) {
  if (!args.clientPackageId) return false;
  const pkg = await lockClientPackage(tx, args.clientPackageId);
  const net = await tx.packageUsageLog.aggregate({ where: { appointmentId: args.appointmentId, clientPackageId: pkg.id }, _sum: { delta: true } });
  if ((net._sum.delta ?? 0) >= 0 || pkg.status === "CANCELLED") return false;
  const remainingCredits = Math.min(pkg.totalCredits, pkg.remainingCredits + 1);
  await tx.clientPackage.update({ where: { id: pkg.id },
    data: { remainingCredits, status: deriveStatus(remainingCredits, pkg.expiresAt, args.now) } });
  await tx.packageUsageLog.create({ data: { clientPackageId: pkg.id, appointmentId: args.appointmentId, delta: 1,
    reason: args.reason ?? "Estorno por cancelamento do agendamento", actorUserId: args.actorUserId } });
  return true;
}

/** In-person purchase: ADMIN activates a package for a client (validity in days, initial credits, log +N). */
export async function activateClientPackage(actor: Actor, input: { clientId: string; packageId: string; notes?: string | null }, now: Date = new Date()) {
  assertAdmin(actor);
  return prisma.$transaction(async (tx) => {
    const [client, pkg] = await Promise.all([
      tx.user.findUnique({ where: { id: input.clientId } }),
      tx.package.findUnique({ where: { id: input.packageId } }),
    ]);
    if (!client) throw new BookingError("NOT_FOUND", "Cliente não encontrado.");
    if (client.role !== "CLIENT") throw new BookingError("INVALID_INPUT", "Pacotes só podem ser ativados para clientes.");
    if (!pkg || !pkg.isActive) throw new BookingError("NOT_FOUND", "Pacote não encontrado ou inativo.");
    return tx.clientPackage.create({
      data: { clientId: client.id, packageId: pkg.id, remainingCredits: pkg.totalCredits, totalCredits: pkg.totalCredits,
        purchasedAt: now, expiresAt: new Date(now.getTime() + pkg.validityDays * DAY_MS), status: "ACTIVE",
        activatedByAdminId: actor.id, notes: input.notes ?? null,
        usageLogs: { create: { delta: pkg.totalCredits, reason: "Ativação presencial do pacote", actorUserId: actor.id } } },
      include: { package: true, usageLogs: true },
    });
  }, TX_OPTIONS);
}

/** Audited manual adjustment by ADMIN (positive or negative delta, kept within [0, totalCredits]). */
export async function adjustClientPackage(actor: Actor, input: { clientPackageId: string; delta: number; reason: string }, now: Date = new Date()) {
  assertAdmin(actor);
  if (!Number.isInteger(input.delta) || input.delta === 0) throw new BookingError("INVALID_INPUT", "Ajuste deve ser um inteiro diferente de zero.");
  return prisma.$transaction(async (tx) => {
    const pkg = await lockClientPackage(tx, input.clientPackageId);
    if (pkg.status === "CANCELLED") throw new BookingError("PACKAGE_INACTIVE", "Pacote cancelado.");
    const remainingCredits = pkg.remainingCredits + input.delta;
    if (remainingCredits < 0 || remainingCredits > pkg.totalCredits)
      throw new BookingError("PACKAGE_BALANCE_OUT_OF_RANGE", `Saldo resultante deve ficar entre 0 e ${pkg.totalCredits}.`);
    await tx.packageUsageLog.create({ data: { clientPackageId: pkg.id, delta: input.delta, reason: input.reason, actorUserId: actor.id } });
    return tx.clientPackage.update({ where: { id: pkg.id }, include: { package: true },
      data: { remainingCredits, status: deriveStatus(remainingCredits, pkg.expiresAt, now) } });
  }, TX_OPTIONS);
}

/** Client view (or ADMIN view of one client): balance, validity and history. */
export async function listClientPackages(clientId: string, now: Date = new Date(), db: Db = prisma) {
  await expireStalePackages(db, now, clientId);
  return db.clientPackage.findMany({ where: { clientId }, orderBy: [{ status: "asc" }, { expiresAt: "desc" }],
    include: { package: { include: { service: { select: { id: true, name: true } } } },
      usageLogs: { orderBy: { createdAt: "asc" }, select: { id: true, delta: true, reason: true, appointmentId: true, createdAt: true } } } });
}
