import type { DiscountType, Promotion, Service } from "@prisma/client";
import { prisma } from "@/lib/prisma";
import type { Db } from "./context";
import { BookingError } from "./errors";

type PromotionLike = Pick<Promotion, "id" | "title" | "discountType" | "discountValue" | "startsAt" | "endsAt" | "isActive">;

/** Active at `now`: isActive && startsAt <= now <= endsAt. Expired, future and inactive ones never apply. */
export function isPromotionActive(promo: PromotionLike, now: Date) {
  const t = now.getTime();
  return promo.isActive && promo.startsAt.getTime() <= t && t <= promo.endsAt.getTime();
}

/** FIXED_PRICE = the promotional price itself; PERCENT = % off. Never above the base price, never negative. */
export function applyDiscount(basePriceCents: number, type: DiscountType, value: number) {
  const price = type === "FIXED_PRICE" ? value : Math.round((basePriceCents * (100 - Math.min(100, value))) / 100);
  return Math.max(0, Math.min(basePriceCents, price));
}

/** The best (lowest-price) promotion active at `now`, or null. */
export function pickPromotion<P extends PromotionLike>(basePriceCents: number, promotions: P[], now: Date) {
  let best: { promotion: P; priceCents: number } | null = null;
  for (const promotion of promotions) {
    if (!isPromotionActive(promotion, now)) continue;
    const priceCents = applyDiscount(basePriceCents, promotion.discountType, promotion.discountValue);
    if (!best || priceCents < best.priceCents) best = { promotion, priceCents };
  }
  return best;
}

export type PricedLine = {
  serviceId: string; name: string; category: string; durationMinutes: number;
  basePriceCents: number; priceCents: number; promotionId: string | null; promotionTitle: string | null;
};

export function priceService(service: Service & { promotions: PromotionLike[] }, now: Date): PricedLine {
  const best = pickPromotion(service.priceCents, service.promotions, now);
  return {
    serviceId: service.id, name: service.name, category: service.category, durationMinutes: service.durationMinutes,
    basePriceCents: service.priceCents, priceCents: best?.priceCents ?? service.priceCents,
    promotionId: best?.promotion.id ?? null, promotionTitle: best?.promotion.title ?? null,
  };
}

function promotionWindow(now: Date) {
  return { where: { isActive: true, startsAt: { lte: now }, endsAt: { gte: now } } };
}

/** Prices a selection of active services (order preserved, no duplicates) at `now`. */
export async function quoteServices(serviceIds: string[], now: Date = new Date(), db: Db = prisma) {
  if (serviceIds.length === 0) throw new BookingError("INVALID_INPUT", "Escolha pelo menos um serviço.");
  if (new Set(serviceIds).size !== serviceIds.length) throw new BookingError("INVALID_INPUT", "Serviço repetido na seleção.");
  const services = await db.service.findMany({ where: { id: { in: serviceIds } }, include: { promotions: promotionWindow(now) } });
  const byId = new Map(services.map((s) => [s.id, s]));
  const lines = serviceIds.map((id) => {
    const service = byId.get(id);
    if (!service || !service.isActive) throw new BookingError("SERVICE_UNAVAILABLE", "Serviço indisponível.");
    return priceService(service, now);
  });
  return {
    lines,
    totalDurationMinutes: lines.reduce((sum, l) => sum + l.durationMinutes, 0),
    totalPriceCents: lines.reduce((sum, l) => sum + l.priceCents, 0),
  };
}

/** Public catalogue with the promotion active right now already applied. */
export async function listCatalog(now: Date = new Date(), db: Db = prisma) {
  const services = await db.service.findMany({ where: { isActive: true }, include: { promotions: promotionWindow(now) },
    orderBy: [{ sortOrder: "asc" }, { name: "asc" }] });
  return services.map((s) => ({ ...priceService(s, now), description: s.description, sortOrder: s.sortOrder }));
}
