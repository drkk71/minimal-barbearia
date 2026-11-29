import { localDate, type Service } from "./client-api";

/** Calendar maths on local (America/Sao_Paulo) YYYY-MM-DD strings, done at UTC noon so DST never shifts a day. */
const parse = (date: string) => new Date(`${date}T12:00:00Z`);
const iso = (d: Date) => d.toISOString().slice(0, 10);
export const addDays = (date: string, n: number) => { const d = parse(date); d.setUTCDate(d.getUTCDate() + n); return iso(d); };
export const dow = (date: string) => parse(date).getUTCDay();
export const dayOfMonth = (date: string) => parse(date).getUTCDate();
export const today = () => localDate();
export const WEEKDAYS = ["Dom", "Seg", "Ter", "Qua", "Qui", "Sex", "Sáb"];
export const dateLabel = (date: string) => new Intl.DateTimeFormat("pt-BR", { timeZone: "UTC", weekday: "short", day: "numeric", month: "short", year: "numeric" }).format(parse(date));
export const monthLabel = (year: number, month: number) => new Intl.DateTimeFormat("pt-BR", { timeZone: "UTC", month: "long", year: "numeric" }).format(new Date(Date.UTC(year, month, 1, 12)));
export function monthDays(year: number, month: number) {
  const first = new Date(Date.UTC(year, month, 1, 12));
  const count = new Date(Date.UTC(year, month + 1, 0, 12)).getUTCDate();
  return { lead: first.getUTCDay(), days: Array.from({ length: count }, (_, i) => iso(new Date(Date.UTC(year, month, i + 1, 12)))) };
}
/** Local date of an instant in São Paulo. */
export const zonedDate = (instant: string) => localDate(new Date(instant));
export const zonedTime = (instant: string) => new Intl.DateTimeFormat("pt-BR", { timeZone: "America/Sao_Paulo", hour: "2-digit", minute: "2-digit" }).format(new Date(instant));

type Promo = NonNullable<Service["promotions"]>[number];
/** Percentage off, rounded like the approved v2 (Corte 35→30 = 14%). */
export const pct = (base: number, price: number) => base > 0 ? Math.round(((base - price) / base) * 100) : 0;

/** Best weekly-recurring promotion of a service (e.g. Seg–Qua), from the real catalogue. */
export function recurringPromo(service: Service): Promo | undefined {
  return (service.promotions ?? []).filter((p) => p.daysOfWeek.length > 0 && p.promoPriceCents < service.basePriceCents)
    .sort((a, b) => a.promoPriceCents - b.promoPriceCents)[0];
}
const inWindow = (p: Promo, date: string) => p.startsAt.slice(0, 10) <= date && date <= p.endsAt.slice(0, 10);
/** Does a recurring discount apply to this service on this visit date? (Visual hint only — the server quote is authoritative.) */
export function promoOn(service: Service, date: string) {
  return (service.promotions ?? []).filter((p) => p.daysOfWeek.includes(dow(date)) && inWindow(p, date) && p.promoPriceCents < service.basePriceCents)
    .sort((a, b) => a.promoPriceCents - b.promoPriceCents)[0];
}
/** Estimated price for a date until /api/availability returns the real quote. */
export function estimatePrice(service: Service, date: string) {
  const recurring = promoOn(service, date)?.promoPriceCents;
  const general = (service.promotions ?? []).filter((p) => !p.daysOfWeek.length && inWindow(p, date)).map((p) => p.promoPriceCents);
  return Math.min(service.basePriceCents, recurring ?? Infinity, ...general);
}
/** A promotion with no weekday restriction, active right now (catalogue price below base without a recurring one). */
export function generalPrice(service: Service) {
  const recurringToday = (service.promotions ?? []).some((p) => p.daysOfWeek.length && p.promoPriceCents === service.priceCents);
  return service.priceCents < service.basePriceCents && !recurringToday ? service.priceCents : null;
}
const SHORT = ["Dom", "Seg", "Ter", "Qua", "Qui", "Sex", "Sáb"];
/** [1,2,3] → "Seg–Qua"; [2,4] → "Ter, Qui". */
export function daysLabel(days: number[]) {
  const sorted = [...new Set(days)].sort((a, b) => a - b);
  const contiguous = sorted.every((d, i) => i === 0 || d === sorted[i - 1] + 1);
  return contiguous && sorted.length > 2 ? `${SHORT[sorted[0]]}–${SHORT[sorted[sorted.length - 1]]}` : sorted.map((d) => SHORT[d]).join(", ");
}
const PHOTOS: Record<string, string> = { thiago: "/images/v2/thiago-studio-color.png", gustavo: "/images/v2/gustavo-studio-color.png" };
/** Colour studio portrait (never grayscale): the admin's avatar wins, the approved v2 portraits are the fallback. */
export const barberPhoto = (b: { slug: string; avatarUrl: string | null }) => b.avatarUrl && !/-editorial\.png$/.test(b.avatarUrl) ? b.avatarUrl : PHOTOS[b.slug] ?? b.avatarUrl ?? null;
export const initials = (name: string) => name.trim().split(/[\s-]+/u).slice(0, 2).map((p) => Array.from(p)[0] ?? "").join("").toLocaleUpperCase("pt-BR");
export const fold = (text: string) => text.normalize("NFD").replace(/\p{M}/gu, "").toLowerCase();
