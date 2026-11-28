export interface LandingServicePromotion {
  id: string;
  title: string;
  promoPriceCents: number;
  daysOfWeek: number[];
  endsAtIso: string;
  showOnLanding: boolean;
  isActiveToday: boolean;
}

export interface LandingServiceItem {
  id: string;
  name: string;
  category: string;
  description: string | null;
  durationMinutes: number;
  basePriceCents: number;
  priceCents: number;
  landingPromotion: LandingServicePromotion | null;
}

const WEEKDAY_LABELS = ["Dom", "Seg", "Ter", "Qua", "Qui", "Sex", "Sáb"] as const;

export function isSegQuaDays(daysOfWeek: number[]): boolean {
  return (
    daysOfWeek.length === 3 &&
    daysOfWeek.includes(1) &&
    daysOfWeek.includes(2) &&
    daysOfWeek.includes(3)
  );
}

export function formatWeekdaysShort(daysOfWeek: number[]): string {
  if (isSegQuaDays(daysOfWeek)) return "Seg a Qua";
  return [...daysOfWeek]
    .sort((a, b) => a - b)
    .map((day) => WEEKDAY_LABELS[day] ?? "")
    .filter(Boolean)
    .join(" · ");
}

export function formatDiscountOff(discountCents: number): string {
  if (discountCents % 100 === 0) {
    return `-R$ ${discountCents / 100}`;
  }
  return `-R$ ${(discountCents / 100).toFixed(2).replace(".", ",")}`;
}

export interface LandingPackageItem {
  id: string;
  name: string;
  description: string | null;
  priceCents: number;
  validityDays: number;
  totalCredits: number;
  serviceId: string;
  serviceName: string;
  serviceBasePriceCents: number;
}

export interface LandingBarberItem {
  id: string;
  displayName: string;
  slug: string;
  bio: string | null;
  avatarUrl: string | null;
  role: "CLIENT" | "BARBER" | "ADMIN";
}

export function formatMoney(cents: number): string {
  const reais = (cents / 100).toFixed(2).replace(".", ",");
  return `R$ ${reais}`;
}

export function formatDayMonth(isoDate: string, timeZone = "America/Sao_Paulo"): string {
  const date = new Date(isoDate);
  if (Number.isNaN(date.getTime())) return "";
  return new Intl.DateTimeFormat("pt-BR", {
    day: "2-digit",
    month: "2-digit",
    timeZone,
  }).format(date);
}

export function getInitials(name: string): string {
  return name
    .trim()
    .split(/[\s-]+/u)
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => Array.from(part)[0] ?? "")
    .join("")
    .toLocaleUpperCase("pt-BR");
}

/**
 * Fallback descriptions verbatim from LANDING_COPY.md (Fold 3).
 * Used ONLY when Service.description is null/empty in PostgreSQL.
 * Note: "Camuflagem" intentionally omitted because scope is marked [A CONFIRMAR].
 */
export const FALLBACK_SERVICE_DESCRIPTIONS: Record<string, string> = {
  Corte: "Corte completo, do jeito que você pedir.",
  "Corte (1 pente geral)": "Máquina com um pente só, por igual.",
  "Corte Infantil": "Corte para os pequenos.",
  Pezinho: "Acabamento do contorno entre um corte e outro.",
  Barba: "Barba aparada e contornada.",
  Barboterapia: "Barba com cuidado extra.",
  "Pezinho e Barba": "Contorno do cabelo e barba na mesma visita.",
  "Corte e Barba": "O combo completo de cabelo e barba.",
  "Corte e Barboterapia": "Corte com a barba no cuidado extra.",
  "Corte e Sobrancelha": "Corte com acabamento na sobrancelha.",
  "Corte, Barba e Sobrancelha": "Cabelo, barba e sobrancelha de uma vez.",
  "Corte, Barboterapia e Sobrancelha": "O combo mais completo da casa.",
  Hidratação: "Hidratação dos fios.",
  "Limpeza facial": "Limpeza de pele no rosto.",
  "Depilação no Nariz": "Remoção dos pelos do nariz.",
  "Depilação na Orelha": "Remoção dos pelos da orelha.",
  "Depilação Nariz e Orelha": "Nariz e orelha na mesma visita.",
};

export const CATEGORY_ORDER = [
  "Todos",
  "Cabelo",
  "Barba",
  "Combos",
  "Acabamento",
  "Estética",
] as const;

export const MAPS_URL =
  "https://www.google.com/maps/search/?api=1&query=-21.09706497,-45.09000778";
export const INSTAGRAM_URL = "https://www.instagram.com/minimalbarbearia/";
export const PHONE_HREF = "tel:+5535998810820";
export const PHONE_DISPLAY = "(35) 99881-0820";
