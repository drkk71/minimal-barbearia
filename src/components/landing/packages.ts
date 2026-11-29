// Landing "Pacotes 30 dias" data: maps Package rows (PostgreSQL via Prisma) onto
// the three approved v2 cards, with the canonical Minimal catalogue as a safe
// fallback when the database is empty or unreachable.

export type PackageKind = "corte" | "combo" | "barba" | "other";

export interface LandingPackage {
  id: string;
  kind: PackageKind;
  name: string;
  serviceName: string;
  priceCents: number;
  /** Price of the same credits bought one by one (service base price × credits). */
  fullPriceCents: number;
  credits: number;
  validityDays: number;
  featured: boolean;
}

export interface PackageRow {
  id: string;
  name: string;
  priceCents: number;
  validityDays: number;
  totalCredits: number;
  service: { name: string; priceCents: number };
}

const KIND_ORDER: PackageKind[] = ["corte", "combo", "barba", "other"];

function kindOf(serviceName: string): PackageKind {
  const n = serviceName.trim().toLowerCase();
  if (n === "corte") return "corte";
  if (n === "corte e barba") return "combo";
  if (n === "barba") return "barba";
  return "other";
}

/** "4x Cortes e Barba" → "Pacote 4 Cortes e Barba"; names already starting with "Pacote" are kept. */
export function displayPackageName(name: string): string {
  const trimmed = name.trim();
  if (/^pacote\b/i.test(trimmed)) return trimmed;
  return `Pacote ${trimmed.replace(/^(\d+)\s*x\s*/i, "$1 ")}`;
}

export function toLandingPackages(rows: PackageRow[]): LandingPackage[] {
  const mapped = rows
    .filter((row) => row.totalCredits > 0 && row.priceCents > 0)
    .map((row) => ({
      id: row.id,
      kind: kindOf(row.service.name),
      name: displayPackageName(row.name),
      serviceName: row.service.name,
      priceCents: row.priceCents,
      fullPriceCents: row.service.priceCents * row.totalCredits,
      credits: row.totalCredits,
      validityDays: row.validityDays,
      featured: false,
    }))
    .sort(
      (a, b) => KIND_ORDER.indexOf(a.kind) - KIND_ORDER.indexOf(b.kind) || a.priceCents - b.priceCents,
    );

  if (mapped.length === 0) return mapped;
  const comboIndex = mapped.findIndex((p) => p.kind === "combo");
  const featuredIndex = comboIndex >= 0 ? comboIndex : Math.floor((mapped.length - 1) / 2);
  return mapped.map((p, i) => ({ ...p, featured: i === featuredIndex }));
}

/** Canonical catalogue (prisma/seed.ts): used when the DB is empty or unavailable. */
export const FALLBACK_PACKAGES: LandingPackage[] = toLandingPackages([
  { id: "fallback-corte", name: "Pacote 4 Cortes", priceCents: 10000, validityDays: 30, totalCredits: 4, service: { name: "Corte", priceCents: 3500 } },
  { id: "fallback-combo", name: "4x Cortes e Barba", priceCents: 15000, validityDays: 30, totalCredits: 4, service: { name: "Corte e Barba", priceCents: 5500 } },
  { id: "fallback-barba", name: "Pacote 4 Barbas", priceCents: 7000, validityDays: 30, totalCredits: 4, service: { name: "Barba", priceCents: 2500 } },
]);

/** R$ 100 for whole reais, R$ 37,50 otherwise. */
export function formatBRL(cents: number): string {
  const whole = cents % 100 === 0;
  return `R$ ${(cents / 100).toLocaleString("pt-BR", {
    minimumFractionDigits: whole ? 0 : 2,
    maximumFractionDigits: 2,
  })}`;
}

/** Always two decimals: R$ 25,00. */
export function formatBRLCents(cents: number): string {
  return `R$ ${(cents / 100).toLocaleString("pt-BR", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
}

export function savingPercent(pkg: LandingPackage): number {
  if (pkg.fullPriceCents <= pkg.priceCents) return 0;
  return Math.round(((pkg.fullPriceCents - pkg.priceCents) / pkg.fullPriceCents) * 100);
}
