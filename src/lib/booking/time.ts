import { BookingError } from "./errors";

/**
 * Deterministic wall-clock <-> UTC conversion for an IANA zone (default America/Sao_Paulo).
 * Uses Intl offsets only, so the result never depends on the machine's TZ.
 */
export const SHOP_TIMEZONE = "America/Sao_Paulo";
export const MINUTE_MS = 60_000;
export const DAY_MS = 86_400_000;
/** Furthest a booking (create, reschedule or availability lookup) may reach into the future. */
export const MAX_BOOKING_HORIZON_DAYS = 90;

const DATE_RE = /^(\d{4})-(\d{2})-(\d{2})$/;
const TIME_RE = /^(?:([01]\d|2[0-3]):([0-5]\d)|24:00)$/;

const formatters = new Map<string, Intl.DateTimeFormat>();
function formatter(timeZone: string) {
  let fmt = formatters.get(timeZone);
  if (!fmt) {
    fmt = new Intl.DateTimeFormat("en-US", {
      timeZone, hourCycle: "h23", year: "numeric", month: "2-digit", day: "2-digit",
      hour: "2-digit", minute: "2-digit", second: "2-digit",
    });
    formatters.set(timeZone, fmt);
  }
  return fmt;
}

function wallParts(instant: number, timeZone: string) {
  const out: Record<string, number> = {};
  for (const part of formatter(timeZone).formatToParts(new Date(instant)))
    if (part.type !== "literal") out[part.type] = Number(part.value);
  return out as { year: number; month: number; day: number; hour: number; minute: number; second: number };
}

/** Offset (ms) to add to UTC to obtain wall-clock time in `timeZone` at `instant`. */
export function zoneOffsetMs(instant: number, timeZone = SHOP_TIMEZONE) {
  const p = wallParts(instant, timeZone);
  const asUtc = Date.UTC(p.year, p.month - 1, p.day, p.hour, p.minute, p.second);
  return asUtc - Math.floor(instant / 1000) * 1000;
}

export function isValidDate(date: string) {
  const m = DATE_RE.exec(date);
  if (!m) return false;
  const d = new Date(Date.UTC(Number(m[1]), Number(m[2]) - 1, Number(m[3])));
  return d.toISOString().slice(0, 10) === date;
}

export function isValidTime(time: string) {
  return TIME_RE.test(time);
}

export function timeToMinutes(time: string) {
  if (!isValidTime(time)) throw new BookingError("INVALID_INPUT", `Horário inválido: ${time}`);
  const [h, m] = time.split(":").map(Number);
  return h * 60 + m;
}

export function minutesToTime(minutes: number) {
  return `${String(Math.floor(minutes / 60)).padStart(2, "0")}:${String(minutes % 60).padStart(2, "0")}`;
}

function assertDate(date: string) {
  if (!isValidDate(date)) throw new BookingError("INVALID_INPUT", `Data inválida: ${date}`);
}

/** Local date + HH:mm in `timeZone` -> UTC Date ("24:00" is the next local midnight). */
export function zonedToUtc(date: string, time: string, timeZone = SHOP_TIMEZONE): Date {
  assertDate(date);
  const [y, mo, d] = date.split("-").map(Number);
  const minutes = timeToMinutes(time);
  const wall = Date.UTC(y, mo - 1, d, 0, minutes);
  let guess = wall - zoneOffsetMs(wall, timeZone);
  const corrected = zoneOffsetMs(guess, timeZone);
  if (wall - corrected !== guess) guess = wall - corrected;
  return new Date(guess);
}

/** UTC instant -> wall-clock fields in `timeZone`. */
export function utcToZoned(instant: Date | number, timeZone = SHOP_TIMEZONE) {
  const ms = typeof instant === "number" ? instant : instant.getTime();
  const p = wallParts(ms, timeZone);
  const date = `${p.year}-${String(p.month).padStart(2, "0")}-${String(p.day).padStart(2, "0")}`;
  return { date, time: minutesToTime(p.hour * 60 + p.minute), dayOfWeek: dayOfWeek(date) };
}

/** Calendar weekday (0 = Sunday) of a local YYYY-MM-DD, independent of any zone. */
export function dayOfWeek(date: string) {
  assertDate(date);
  return new Date(`${date}T12:00:00Z`).getUTCDay();
}

export function addDays(date: string, days: number) {
  assertDate(date);
  return new Date(Date.parse(`${date}T12:00:00Z`) + days * DAY_MS).toISOString().slice(0, 10);
}

/** [start, end) of a local calendar day in UTC. */
export function localDayRange(date: string, timeZone = SHOP_TIMEZONE) {
  return { start: zonedToUtc(date, "00:00", timeZone), end: zonedToUtc(addDays(date, 1), "00:00", timeZone) };
}

/** Prisma @db.Date column value for a local calendar date (stored as UTC midnight). */
export function dbDate(date: string) {
  assertDate(date);
  return new Date(`${date}T00:00:00.000Z`);
}

export function fromDbDate(value: Date) {
  return value.toISOString().slice(0, 10);
}

/** First instant a client may book: never the past, and at least `leadMinutes` ahead. */
export function isBookableStart(startAt: number, now: number, leadMinutes: number) {
  return startAt > now && startAt >= now + leadMinutes * MINUTE_MS;
}

export function assertBookableStart(startAt: Date, now: Date, leadMinutes: number) {
  if (startAt.getTime() <= now.getTime()) throw new BookingError("PAST_TIME", "Não é possível agendar no passado.");
  if (!isBookableStart(startAt.getTime(), now.getTime(), leadMinutes))
    throw new BookingError("BOOKING_TOO_SOON", `Agendamentos exigem ${leadMinutes} min de antecedência.`);
}

/** Latest instant (exclusive of anything after it) a slot may start: `now` + MAX_BOOKING_HORIZON_DAYS. */
export function bookingHorizonEnd(now: Date | number) {
  return (typeof now === "number" ? now : now.getTime()) + MAX_BOOKING_HORIZON_DAYS * DAY_MS;
}

export function isWithinBookingHorizon(startAt: number, now: number) {
  return startAt <= bookingHorizonEnd(now);
}

const horizonMessage = `Agendamentos só podem ser feitos com até ${MAX_BOOKING_HORIZON_DAYS} dias de antecedência.`;

/** Server-side ceiling for create/reschedule: never trust the client to cap how far ahead it books. */
export function assertWithinBookingHorizon(startAt: Date, now: Date) {
  if (!isWithinBookingHorizon(startAt.getTime(), now.getTime())) throw new BookingError("BEYOND_BOOKING_HORIZON", horizonMessage);
}

/** Availability lookups: a local date after (today in `timeZone`) + MAX_BOOKING_HORIZON_DAYS is rejected to stop far-future scans. */
export function assertDateWithinBookingHorizon(date: string, now: Date, timeZone = SHOP_TIMEZONE) {
  assertDate(date);
  if (date > addDays(utcToZoned(now, timeZone).date, MAX_BOOKING_HORIZON_DAYS)) throw new BookingError("BEYOND_BOOKING_HORIZON", horizonMessage);
}

export function assertCancellable(startAt: Date, now: Date, cancelLeadMinutes: number) {
  if (now.getTime() > startAt.getTime() - cancelLeadMinutes * MINUTE_MS)
    throw new BookingError("CANCEL_WINDOW_CLOSED", "O prazo para cancelar ou remarcar este horário terminou.");
}
