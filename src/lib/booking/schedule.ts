import { prisma } from "@/lib/prisma";
import { assertCanManageBarber, getShopSettings, TX_OPTIONS, type Actor } from "./context";
import { BookingError } from "./errors";
import { dbDate, fromDbDate, localDayRange, timeToMinutes } from "./time";

export type WorkingDayInput = {
  dayOfWeek: number; startTime: string; endTime: string; breakStart?: string | null; breakEnd?: string | null; isDayOff: boolean;
};

function assertRange(start: string, end: string, label: string) {
  if (timeToMinutes(end) <= timeToMinutes(start)) throw new BookingError("INVALID_INPUT", `${label}: o fim deve ser depois do início.`);
}

export function validateWorkingDay(day: WorkingDayInput) {
  if (!Number.isInteger(day.dayOfWeek) || day.dayOfWeek < 0 || day.dayOfWeek > 6) throw new BookingError("INVALID_INPUT", "Dia da semana inválido.");
  assertRange(day.startTime, day.endTime, "Expediente");
  const hasStart = day.breakStart != null, hasEnd = day.breakEnd != null;
  if (hasStart !== hasEnd) throw new BookingError("INVALID_INPUT", "Almoço exige início e fim (ou nenhum dos dois).");
  if (hasStart) {
    assertRange(day.breakStart!, day.breakEnd!, "Almoço");
    if (timeToMinutes(day.breakStart!) < timeToMinutes(day.startTime) || timeToMinutes(day.breakEnd!) > timeToMinutes(day.endTime))
      throw new BookingError("INVALID_INPUT", "O almoço precisa ficar dentro do expediente.");
  }
}

export async function getWorkingHours(actor: Actor, barberId: string) {
  await assertCanManageBarber(prisma, actor, barberId);
  return prisma.workingHours.findMany({ where: { barberId }, orderBy: { dayOfWeek: "asc" } });
}

/** Replaces the given weekdays of a barber's weekly schedule (own agenda for BARBER, any for ADMIN). */
export async function setWorkingHours(actor: Actor, barberId: string, days: WorkingDayInput[]) {
  await assertCanManageBarber(prisma, actor, barberId);
  if (new Set(days.map((d) => d.dayOfWeek)).size !== days.length) throw new BookingError("INVALID_INPUT", "Dia da semana repetido.");
  days.forEach(validateWorkingDay);
  return prisma.$transaction(async (tx) => {
    for (const d of days) {
      const data = { startTime: d.startTime, endTime: d.endTime, breakStart: d.breakStart ?? null, breakEnd: d.breakEnd ?? null, isDayOff: d.isDayOff };
      await tx.workingHours.upsert({ where: { barberId_dayOfWeek: { barberId, dayOfWeek: d.dayOfWeek } }, update: data,
        create: { barberId, dayOfWeek: d.dayOfWeek, ...data } });
    }
    return tx.workingHours.findMany({ where: { barberId }, orderBy: { dayOfWeek: "asc" } });
  }, TX_OPTIONS);
}

const serializeExtra = <T extends { date: Date }>(e: T) => ({ ...e, date: fromDbDate(e.date) });

export async function listExtraAvailability(actor: Actor, barberId: string, range: { from?: string; to?: string } = {}) {
  await assertCanManageBarber(prisma, actor, barberId);
  const rows = await prisma.extraAvailability.findMany({ orderBy: [{ date: "asc" }, { startTime: "asc" }],
    where: { barberId, date: { ...(range.from ? { gte: dbDate(range.from) } : {}), ...(range.to ? { lte: dbDate(range.to) } : {}) } } });
  return rows.map(serializeExtra);
}

/** Extra opening on any date — including a day off such as Sunday. */
export async function addExtraAvailability(actor: Actor, barberId: string, input: { date: string; startTime: string; endTime: string; reason?: string | null }) {
  await assertCanManageBarber(prisma, actor, barberId);
  assertRange(input.startTime, input.endTime, "Horário extra");
  const row = await prisma.extraAvailability.create({ data: { barberId, date: dbDate(input.date), startTime: input.startTime,
    endTime: input.endTime, reason: input.reason ?? null } });
  return serializeExtra(row);
}

export async function removeExtraAvailability(actor: Actor, barberId: string, id: string) {
  await assertCanManageBarber(prisma, actor, barberId);
  const res = await prisma.extraAvailability.deleteMany({ where: { id, barberId } });
  if (res.count === 0) throw new BookingError("NOT_FOUND", "Horário extra não encontrado.");
}

export async function listTimeBlocks(actor: Actor, barberId: string, range: { from?: Date; to?: Date } = {}) {
  await assertCanManageBarber(prisma, actor, barberId);
  return prisma.timeBlock.findMany({ orderBy: { startAt: "asc" },
    where: { barberId, ...(range.to ? { startAt: { lt: range.to } } : {}), ...(range.from ? { endAt: { gt: range.from } } : {}) } });
}

/** Locks a time range, or a whole local day when `date` is given. Existing appointments are kept. */
export async function addTimeBlock(actor: Actor, barberId: string, input: { startAt?: Date; endAt?: Date; date?: string; reason?: string | null }) {
  await assertCanManageBarber(prisma, actor, barberId);
  let { startAt, endAt } = input;
  if (input.date) {
    const settings = await getShopSettings();
    ({ start: startAt, end: endAt } = localDayRange(input.date, settings.timezone));
  }
  if (!startAt || !endAt || endAt.getTime() <= startAt.getTime()) throw new BookingError("INVALID_INPUT", "Intervalo de bloqueio inválido.");
  return prisma.timeBlock.create({ data: { barberId, startAt, endAt, reason: input.reason ?? null } });
}

export async function removeTimeBlock(actor: Actor, barberId: string, id: string) {
  await assertCanManageBarber(prisma, actor, barberId);
  const res = await prisma.timeBlock.deleteMany({ where: { id, barberId } });
  if (res.count === 0) throw new BookingError("NOT_FOUND", "Bloqueio não encontrado.");
}
