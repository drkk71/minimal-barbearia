import type { ClientPackageStatus, DiscountType } from "@prisma/client";
import { hash } from "bcryptjs";
import { prisma } from "@/lib/prisma";
import { assertAdmin, getShopSettings, TX_OPTIONS, type Actor } from "./context";
import { BookingError } from "./errors";
import { localDayRange } from "./time";

/** ADMIN-only management of catalogue, promotions, packages, team and shop settings. */

function notFoundOnP2025(label: string) {
  return (error: unknown): never => {
    if ((error as { code?: string })?.code === "P2025") throw new BookingError("NOT_FOUND", `${label} não encontrado.`);
    if ((error as { code?: string })?.code === "P2002") throw new BookingError("INVALID_INPUT", `${label} já existe com estes dados.`);
    throw error;
  };
}

// ---------- services ----------
export type ServiceInput = { name: string; category: string; description?: string | null; durationMinutes: number;
  priceCents: number; isActive?: boolean; sortOrder?: number };

export async function listServicesAdmin(actor: Actor) {
  assertAdmin(actor);
  return prisma.service.findMany({ orderBy: [{ sortOrder: "asc" }, { name: "asc" }], include: { promotions: true } });
}
export async function createService(actor: Actor, input: ServiceInput) {
  assertAdmin(actor);
  return prisma.service.create({ data: input }).catch(notFoundOnP2025("Serviço"));
}
export async function updateService(actor: Actor, id: string, input: Partial<ServiceInput>) {
  assertAdmin(actor);
  return prisma.service.update({ where: { id }, data: input }).catch(notFoundOnP2025("Serviço"));
}

// ---------- promotions ----------
export type PromotionInput = { title: string; description?: string | null; serviceId: string; discountType: DiscountType;
  discountValue: number; startsAt: Date; endsAt: Date; isActive?: boolean; showOnLanding?: boolean; daysOfWeek?: number[] };

function assertPromotion(p: Partial<PromotionInput>) {
  if (p.daysOfWeek?.some(day => !Number.isInteger(day) || day < 0 || day > 6)) throw new BookingError("INVALID_INPUT", "Dias da semana devem estar entre 0 e 6.");
  if (p.startsAt && p.endsAt && p.endsAt.getTime() <= p.startsAt.getTime()) throw new BookingError("INVALID_INPUT", "A promoção deve terminar depois de começar.");
  if (p.discountType === "PERCENT" && p.discountValue != null && p.discountValue > 100) throw new BookingError("INVALID_INPUT", "Desconto percentual máximo é 100.");
}
export async function listPromotions(actor: Actor) {
  assertAdmin(actor);
  return prisma.promotion.findMany({ orderBy: { startsAt: "desc" }, include: { service: { select: { id: true, name: true, priceCents: true } } } });
}
export async function createPromotion(actor: Actor, input: PromotionInput) {
  assertAdmin(actor);
  assertPromotion(input);
  return prisma.promotion.create({ data: input }).catch(notFoundOnP2025("Promoção"));
}
export async function updatePromotion(actor: Actor, id: string, input: Partial<PromotionInput>) {
  assertAdmin(actor);
  const current = await prisma.promotion.findUnique({ where: { id } });
  if (!current) throw new BookingError("NOT_FOUND", "Promoção não encontrada.");
  assertPromotion({ ...current, ...input });
  return prisma.promotion.update({ where: { id }, data: input });
}
export async function deletePromotion(actor: Actor, id: string) {
  assertAdmin(actor);
  await prisma.promotion.delete({ where: { id } }).catch(notFoundOnP2025("Promoção"));
}

// ---------- packages (definitions) ----------
export type PackageInput = { name: string; description?: string | null; priceCents: number; validityDays: number;
  totalCredits: number; serviceId: string; isActive?: boolean };

export async function listPackagesAdmin(actor: Actor) {
  assertAdmin(actor);
  return prisma.package.findMany({ orderBy: { name: "asc" }, include: { service: { select: { id: true, name: true } } } });
}
export async function createPackage(actor: Actor, input: PackageInput) {
  assertAdmin(actor);
  return prisma.package.create({ data: input }).catch(notFoundOnP2025("Pacote"));
}
export async function updatePackage(actor: Actor, id: string, input: Partial<PackageInput>) {
  assertAdmin(actor);
  return prisma.package.update({ where: { id }, data: input }).catch(notFoundOnP2025("Pacote"));
}
export async function listClientPackagesAdmin(actor: Actor, filter: { clientId?: string; status?: ClientPackageStatus }) {
  assertAdmin(actor);
  return prisma.clientPackage.findMany({ where: { ...(filter.clientId ? { clientId: filter.clientId } : {}), ...(filter.status ? { status: filter.status } : {}) },
    orderBy: { purchasedAt: "desc" }, include: { package: true, client: { select: { id: true, name: true, email: true, phone: true } },
      usageLogs: { orderBy: { createdAt: "asc" } } } });
}

// ---------- clients ----------
export async function searchClients(actor: Actor, q: string) {
  assertAdmin(actor);
  const term = q.trim();
  return prisma.user.findMany({ take: 20, orderBy: { name: "asc" }, select: { id: true, name: true, email: true, phone: true },
    where: { role: "CLIENT", ...(term ? { OR: [{ name: { contains: term, mode: "insensitive" } }, { email: { contains: term, mode: "insensitive" } }, { phone: { contains: term } }] } : {}) } });
}

// ---------- team ----------
export type BarberInput = { name: string; email: string; password: string; phone?: string | null; displayName: string; slug: string; bio?: string | null; avatarUrl?: string | null };
export type BarberProfileUpdate = { displayName?: string; bio?: string | null; avatarUrl?: string | null; isActive?: boolean; sortOrder?: number };

/** Keep persisted OAuth credentials inside the server, including in mutation responses. */
function withoutGoogleTokens<T extends { googleAccessToken: string | null; googleRefreshToken: string | null }>(profile: T) {
  const { googleAccessToken, googleRefreshToken, ...safeProfile } = profile;
  return safeProfile;
}

export async function listTeam(actor: Actor) {
  assertAdmin(actor);
  const team = await prisma.barberProfile.findMany({ orderBy: [{ sortOrder: "asc" }, { id: "asc" }],
    include: { user: { select: { id: true, name: true, email: true, phone: true, role: true } }, workingHours: { orderBy: { dayOfWeek: "asc" } } } });
  return team.map(withoutGoogleTokens);
}

/** Hires a barber: BARBER user + active profile + default weekly schedule (Mon–Fri 08–20, Sat 08–18, Sun off). */
export async function createBarber(actor: Actor, input: BarberInput) {
  assertAdmin(actor);
  const passwordHash = await hash(input.password, 12);
  return prisma.$transaction(async (tx) => {
    const sortOrder = (await tx.barberProfile.count());
    const user = await tx.user.create({ data: { name: input.name, email: input.email.trim().toLowerCase(), phone: input.phone ?? null, role: "BARBER", passwordHash } });
    const profile = await tx.barberProfile.create({
      data: { userId: user.id, displayName: input.displayName, slug: input.slug, bio: input.bio ?? null, avatarUrl: input.avatarUrl ?? null, sortOrder,
        workingHours: { create: Array.from({ length: 7 }, (_, dayOfWeek) => ({ dayOfWeek, startTime: "08:00",
          endTime: dayOfWeek === 6 ? "18:00" : "20:00", isDayOff: dayOfWeek === 0 })) } },
      include: { user: { select: { id: true, name: true, email: true, role: true } }, workingHours: true },
    });
    return withoutGoogleTokens(profile);
  }, TX_OPTIONS).catch(notFoundOnP2025("Barbeiro"));
}
export async function updateBarberProfile(actor: Actor, barberId: string, input: BarberProfileUpdate) {
  assertAdmin(actor);
  const profile = await prisma.barberProfile.update({ where: { id: barberId }, data: input }).catch(notFoundOnP2025("Barbeiro"));
  return withoutGoogleTokens(profile);
}

// ---------- settings ----------
export type SettingsInput = { slotIntervalMinutes?: number; minBookingLeadMinutes?: number; minCancelLeadMinutes?: number };
export async function readSettings(actor: Actor) {
  assertAdmin(actor);
  return getShopSettings();
}
export async function updateSettings(actor: Actor, input: SettingsInput) {
  assertAdmin(actor);
  await getShopSettings();
  return prisma.shopSettings.update({ where: { id: "default" }, data: input });
}

// ---------- operational summary ----------
export async function getAdminSummary(actor: Actor, date: string) {
  assertAdmin(actor);
  const { start, end } = localDayRange(date);
  const [appointments, activePackages] = await Promise.all([
    prisma.appointment.findMany({ where: { startAt: { gte: start, lt: end } }, select: { status: true, totalPriceCents: true } }),
    prisma.clientPackage.count({ where: { status: "ACTIVE", remainingCredits: { gt: 0 }, expiresAt: { gt: new Date() } } }),
  ]);
  return { appointments: appointments.length, completed: appointments.filter(a => a.status === "COMPLETED").length,
    noShows: appointments.filter(a => a.status === "NO_SHOW").length, activePackages,
    estimatedRevenueCents: appointments.filter(a => a.status === "COMPLETED").reduce((sum, a) => sum + a.totalPriceCents, 0) };
}
