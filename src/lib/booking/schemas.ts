import { z } from "zod";
import { isValidDate, isValidTime } from "./time";

/** Zod contracts for every booking API body/query. Instants are ISO-8601 with offset; local data is YYYY-MM-DD / HH:mm. */
export const id = z.string().trim().min(1).max(64);
export const localDate = z.string().refine(isValidDate, "Data deve ser YYYY-MM-DD válida.");
export const localTime = z.string().refine(isValidTime, "Horário deve ser HH:mm.");
export const instant = z.iso.datetime({ offset: true }).transform((v) => new Date(v));
const optionalText = (max: number) => z.string().trim().max(max).nullish();
const statusEnum = z.enum(["CONFIRMED", "IN_PROGRESS", "COMPLETED", "NO_SHOW", "CANCELLED"]);
const serviceIdList = z.array(id).min(1).max(10);

export const availabilityQuery = z.object({
  date: localDate,
  barber: z.string().trim().min(1).max(64).default("any"),
  services: z.string().transform((v) => v.split(",").map((s) => s.trim()).filter(Boolean)).pipe(serviceIdList),
});

export const createAppointmentBody = z.object({
  barberId: z.union([z.literal("any"), id]),
  serviceIds: serviceIdList,
  startAt: instant,
  clientId: id.nullish(),
  guestName: optionalText(120),
  guestPhone: optionalText(30),
  clientPackageId: id.nullish(),
  notes: optionalText(500),
}).strict();

export const rescheduleBody = z.object({ startAt: instant, barberId: z.union([z.literal("any"), id]).optional() }).strict();
export const cancelBody = z.object({ reason: optionalText(300) }).strict();
export const statusBody = z.object({ status: statusEnum }).strict();

export const listAppointmentsQuery = z.object({
  from: instant.optional(), to: instant.optional(), barberId: id.optional(),
  status: z.string().transform((v) => v.split(",").filter(Boolean)).pipe(z.array(statusEnum)).optional(),
});

const workingDay = z.object({
  dayOfWeek: z.number().int().min(0).max(6), startTime: localTime, endTime: localTime,
  breakStart: localTime.nullish(), breakEnd: localTime.nullish(), isDayOff: z.boolean(),
}).strict();
export const workingHoursBody = z.object({ days: z.array(workingDay).min(1).max(7) }).strict();

export const extraAvailabilityBody = z.object({ date: localDate, startTime: localTime, endTime: localTime, reason: optionalText(200) }).strict();
export const timeBlockBody = z.union([
  z.object({ date: localDate, reason: optionalText(200) }).strict(),
  z.object({ startAt: instant, endAt: instant, reason: optionalText(200) }).strict(),
]);
export const rangeQuery = z.object({ from: localDate.optional(), to: localDate.optional() });

const money = z.number().int().min(0).max(10_000_000);
export const serviceBody = z.object({
  name: z.string().trim().min(2).max(80), category: z.string().trim().min(2).max(40), description: optionalText(500),
  durationMinutes: z.number().int().min(5).max(480).refine((v) => v % 5 === 0, "Duração em múltiplos de 5 min."),
  priceCents: money, isActive: z.boolean().optional(), sortOrder: z.number().int().min(0).max(10_000).optional(),
}).strict();
export const serviceUpdateBody = serviceBody.partial().strict();

const promotionShape = z.object({
  title: z.string().trim().min(2).max(80), description: optionalText(500), serviceId: id,
  discountType: z.enum(["FIXED_PRICE", "PERCENT"]), discountValue: z.number().int().min(0).max(10_000_000),
  startsAt: instant, endsAt: instant, isActive: z.boolean().optional(), showOnLanding: z.boolean().optional(),
  daysOfWeek: z.array(z.number().int().min(0).max(6)).max(7).default([]),
}).strict();
export const promotionBody = promotionShape
  .refine((p) => p.endsAt > p.startsAt, { message: "A promoção deve terminar depois de começar.", path: ["endsAt"] })
  .refine((p) => p.discountType !== "PERCENT" || p.discountValue <= 100, { message: "Percentual máximo é 100.", path: ["discountValue"] });
export const promotionUpdateBody = promotionShape.partial().extend({ daysOfWeek: z.array(z.number().int().min(0).max(6)).max(7).optional() }).strict();

export const packageBody = z.object({
  name: z.string().trim().min(2).max(80), description: optionalText(500), priceCents: money,
  validityDays: z.number().int().min(1).max(3650), totalCredits: z.number().int().min(1).max(100), serviceId: id,
  isActive: z.boolean().optional(),
}).strict();
export const packageUpdateBody = packageBody.partial().strict();

export const activatePackageBody = z.object({ clientId: id, packageId: id, notes: optionalText(300) }).strict();
export const adjustPackageBody = z.object({ delta: z.number().int().min(-100).max(100).refine((v) => v !== 0, "Ajuste não pode ser zero."),
  reason: z.string().trim().min(3).max(300) }).strict();
export const clientPackagesQuery = z.object({ clientId: id.optional(), status: z.enum(["ACTIVE", "EXHAUSTED", "EXPIRED", "CANCELLED"]).optional() });

export const barberBody = z.object({
  name: z.string().trim().min(2).max(120), email: z.email(), password: z.string().min(8).max(128), phone: optionalText(30),
  displayName: z.string().trim().min(2).max(60), slug: z.string().trim().regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/, "Slug em minúsculas com hífens."),
  bio: optionalText(500), avatarUrl: optionalText(500),
}).strict();
export const barberUpdateBody = z.object({
  displayName: z.string().trim().min(2).max(60).optional(), bio: optionalText(500), avatarUrl: optionalText(500),
  isActive: z.boolean().optional(), sortOrder: z.number().int().min(0).max(1000).optional(),
}).strict();

export const settingsBody = z.object({
  slotIntervalMinutes: z.number().int().min(5).max(240).refine((v) => v % 5 === 0, "Intervalo em múltiplos de 5 min.").optional(),
  minBookingLeadMinutes: z.number().int().min(0).max(43_200).optional(),
  minCancelLeadMinutes: z.number().int().min(0).max(43_200).optional(),
}).strict();
