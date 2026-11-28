import type { Prisma, PrismaClient, UserRole } from "@prisma/client";
import { prisma } from "@/lib/prisma";
import { BookingError } from "./errors";

/** Either the shared client or an interactive-transaction client. */
export type Db = PrismaClient | Prisma.TransactionClient;

/** The authenticated user as resolved server-side by `requireAuth` (role read live from the DB). */
export type Actor = { id: string; role: UserRole };

export const ACTIVE_APPOINTMENT_STATUSES = ["CONFIRMED", "IN_PROGRESS"] as const;

/** Interactive transactions wait on row locks during real concurrency: allow time for the queue. */
export const TX_OPTIONS = { maxWait: 10_000, timeout: 20_000 } as const;

export async function getShopSettings(db: Db = prisma) {
  return db.shopSettings.upsert({ where: { id: "default" }, update: {}, create: { id: "default" } });
}

export function isStaff(actor: Actor) {
  return actor.role === "BARBER" || actor.role === "ADMIN";
}

/** BarberProfile id owned by a staff user, or null. */
export async function getOwnBarberId(db: Db, actor: Actor) {
  if (!isStaff(actor)) return null;
  const profile = await db.barberProfile.findUnique({ where: { userId: actor.id }, select: { id: true } });
  return profile?.id ?? null;
}

/** ADMIN manages every agenda; BARBER only their own; CLIENT none. */
export async function assertCanManageBarber(db: Db, actor: Actor, barberId: string) {
  if (actor.role === "ADMIN") return;
  if (actor.role === "BARBER" && (await getOwnBarberId(db, actor)) === barberId) return;
  throw new BookingError("FORBIDDEN", "Sem permissão para gerenciar a agenda de outro barbeiro.");
}

export function assertAdmin(actor: Actor) {
  if (actor.role !== "ADMIN") throw new BookingError("FORBIDDEN", "Acesso restrito ao administrador.");
}

/** Accepts a BarberProfile id or slug. */
export async function resolveBarber(db: Db, idOrSlug: string) {
  const barber = await db.barberProfile.findFirst({ where: { OR: [{ id: idOrSlug }, { slug: idOrSlug }] } });
  if (!barber) throw new BookingError("NOT_FOUND", "Barbeiro não encontrado.");
  return barber;
}
