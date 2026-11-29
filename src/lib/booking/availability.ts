import { prisma } from "@/lib/prisma";
import { ACTIVE_APPOINTMENT_STATUSES, getShopSettings, resolveBarber, type Db } from "./context";
import { BookingError } from "./errors";
import { assertDateWithinBookingHorizon, dbDate, dayOfWeek, isBookableStart, isWithinBookingHorizon, localDayRange, utcToZoned, zonedToUtc, MINUTE_MS } from "./time";

/** Half-open interval [start, end) in epoch milliseconds. */
export type Interval = { start: number; end: number };

export type WorkingDay = {
  startTime: string; endTime: string; breakStart: string | null; breakEnd: string | null; isDayOff: boolean;
};
export type DayInputs = {
  date: string;
  timeZone: string;
  workingHours: WorkingDay | null;
  extras: { startTime: string; endTime: string }[];
  blocks: { startAt: Date; endAt: Date }[];
  appointments: { startAt: Date; endAt: Date }[];
};

// ---------- pure interval algebra ----------

export function mergeIntervals(intervals: Interval[]): Interval[] {
  const sorted = intervals.filter((i) => i.end > i.start).sort((a, b) => a.start - b.start);
  const out: Interval[] = [];
  for (const cur of sorted) {
    const last = out[out.length - 1];
    if (last && cur.start <= last.end) last.end = Math.max(last.end, cur.end); // adjacent windows join
    else out.push({ ...cur });
  }
  return out;
}

export function subtractIntervals(base: Interval[], remove: Interval[]): Interval[] {
  const cuts = mergeIntervals(remove);
  const out: Interval[] = [];
  for (const seg of mergeIntervals(base)) {
    let cursor = seg.start;
    for (const cut of cuts) {
      if (cut.end <= cursor || cut.start >= seg.end) continue;
      if (cut.start > cursor) out.push({ start: cursor, end: cut.start });
      cursor = Math.max(cursor, cut.end);
      if (cursor >= seg.end) break;
    }
    if (cursor < seg.end) out.push({ start: cursor, end: seg.end });
  }
  return out;
}

export function containsRange(free: Interval[], start: number, end: number) {
  return free.some((i) => i.start <= start && end <= i.end);
}

// ---------- the availability formula ----------

type OpenDay = Pick<DayInputs, "date" | "timeZone" | "workingHours" | "extras">;
const clock = (day: OpenDay) => (time: string) => zonedToUtc(day.date, time, day.timeZone).getTime();

/** WorkingHours of the day ∪ ExtraAvailability of the date (lunch is NOT removed here — see freeIntervals). */
export function openSegments(day: OpenDay): Interval[] {
  const at = clock(day);
  const segments: Interval[] = [];
  const wh = day.workingHours;
  if (wh && !wh.isDayOff) segments.push({ start: at(wh.startTime), end: at(wh.endTime) });
  for (const extra of day.extras) segments.push({ start: at(extra.startTime), end: at(extra.endTime) });
  return mergeIntervals(segments);
}

/** The day's lunch break, only when the shift is worked and both breakStart and breakEnd are set. */
export function lunchIntervals(day: OpenDay): Interval[] {
  const wh = day.workingHours;
  if (!wh || wh.isDayOff || wh.breakStart == null || wh.breakEnd == null) return [];
  const at = clock(day);
  return [{ start: at(wh.breakStart), end: at(wh.breakEnd) }];
}

/** SPEC §4: (WorkingHours ∪ ExtraAvailability) − (Lunch ∪ TimeBlock ∪ active Appointments). An extra never reopens lunch. */
export function freeIntervals(day: DayInputs): Interval[] {
  const busy = [...day.blocks, ...day.appointments].map((b) => ({ start: b.startAt.getTime(), end: b.endAt.getTime() }));
  return subtractIntervals(openSegments(day), [...lunchIntervals(day), ...busy]);
}

/** Segments that anchor the start grid: open − lunch, so the grid restarts exactly when lunch ends. */
function gridSegments(day: OpenDay): Interval[] {
  return subtractIntervals(openSegments(day), lunchIntervals(day));
}

/**
 * Start grid: every `intervalMinutes` from the start of each grid segment. A start is offered only
 * if the whole contiguous block [start, start + duration) fits inside one free interval.
 */
export function computeSlots(day: DayInputs, opts: { durationMinutes: number; intervalMinutes: number; now: Date; leadMinutes: number }) {
  const free = freeIntervals(day);
  const step = opts.intervalMinutes * MINUTE_MS;
  const duration = opts.durationMinutes * MINUTE_MS;
  const slots: number[] = [];
  for (const seg of gridSegments(day))
    for (let t = seg.start; t + duration <= seg.end; t += step)
      if (isBookableStart(t, opts.now.getTime(), opts.leadMinutes) && isWithinBookingHorizon(t, opts.now.getTime())
        && containsRange(free, t, t + duration)) slots.push(t);
  return slots;
}

export function isOnGrid(day: DayInputs, start: number, intervalMinutes: number) {
  const step = intervalMinutes * MINUTE_MS;
  return gridSegments(day).some((seg) => start >= seg.start && start < seg.end && (start - seg.start) % step === 0);
}

// ---------- database loaders ----------

export async function loadDayInputs(db: Db, barberId: string, date: string, timeZone: string, excludeAppointmentId?: string): Promise<DayInputs> {
  const range = localDayRange(date, timeZone);
  const [workingHours, extras, blocks, appointments] = await Promise.all([
    db.workingHours.findUnique({ where: { barberId_dayOfWeek: { barberId, dayOfWeek: dayOfWeek(date) } } }),
    db.extraAvailability.findMany({ where: { barberId, date: dbDate(date) }, select: { startTime: true, endTime: true } }),
    db.timeBlock.findMany({ where: { barberId, startAt: { lt: range.end }, endAt: { gt: range.start } }, select: { startAt: true, endAt: true } }),
    db.appointment.findMany({
      where: { barberId, status: { in: [...ACTIVE_APPOINTMENT_STATUSES] }, startAt: { lt: range.end }, endAt: { gt: range.start },
        ...(excludeAppointmentId ? { id: { not: excludeAppointmentId } } : {}) },
      select: { startAt: true, endAt: true },
    }),
  ]);
  return { date, timeZone, workingHours, extras, blocks, appointments };
}

export type RangeCheck = { barberId: string; startAt: Date; endAt: Date; timeZone: string; intervalMinutes: number;
  enforceGrid: boolean; excludeAppointmentId?: string };

/** Re-validates a concrete block for one barber (used inside the booking transaction). */
export async function isRangeAvailable(db: Db, check: RangeCheck) {
  const { date } = utcToZoned(check.startAt, check.timeZone);
  if (utcToZoned(check.endAt.getTime() - 1, check.timeZone).date !== date) return false; // never crosses midnight
  const day = await loadDayInputs(db, check.barberId, date, check.timeZone, check.excludeAppointmentId);
  if (check.enforceGrid && !isOnGrid(day, check.startAt.getTime(), check.intervalMinutes)) return false;
  return containsRange(freeIntervals(day), check.startAt.getTime(), check.endAt.getTime());
}

export type AvailabilityQuery = { date: string; barber: string | "any"; durationMinutes: number; now?: Date };

/** Public slot grid for one barber or the union over every active barber ("any"). */
export async function getAvailability(query: AvailabilityQuery, db: Db = prisma) {
  if (!Number.isInteger(query.durationMinutes) || query.durationMinutes <= 0)
    throw new BookingError("INVALID_INPUT", "Duração inválida.");
  const settings = await getShopSettings(db);
  const now = query.now ?? new Date();
  assertDateWithinBookingHorizon(query.date, now, settings.timezone);
  const barbers = query.barber === "any"
    ? await db.barberProfile.findMany({ where: { isActive: true }, orderBy: [{ sortOrder: "asc" }, { id: "asc" }] })
    : [await resolveBarber(db, query.barber)].filter((b) => b.isActive);
  const byStart = new Map<number, string[]>();
  for (const barber of barbers) {
    const day = await loadDayInputs(db, barber.id, query.date, settings.timezone);
    for (const t of computeSlots(day, { durationMinutes: query.durationMinutes, intervalMinutes: settings.slotIntervalMinutes,
      now, leadMinutes: settings.minBookingLeadMinutes })) byStart.set(t, [...(byStart.get(t) ?? []), barber.id]);
  }
  const slots = [...byStart.entries()].sort(([a], [b]) => a - b).map(([t, barberIds]) => ({
    startAt: new Date(t).toISOString(), endAt: new Date(t + query.durationMinutes * MINUTE_MS).toISOString(),
    time: utcToZoned(t, settings.timezone).time, barberIds,
  }));
  return { date: query.date, timezone: settings.timezone, barber: query.barber, durationMinutes: query.durationMinutes,
    slotIntervalMinutes: settings.slotIntervalMinutes, slots };
}
