export type Service = { serviceId: string; name: string; category: string; durationMinutes: number; basePriceCents: number; priceCents: number; promotionTitle: string | null;
  promotions?: { id: string; title: string; daysOfWeek: number[]; promoPriceCents: number; startsAt: string; endsAt: string; showOnLanding: boolean }[] };
export type Barber = { id: string; slug: string; displayName: string; avatarUrl: string | null };
export type Slot = { startAt: string; endAt: string; time: string; barberIds: string[] };
export type Availability = { slots: Slot[]; quote: { lines: Service[]; totalPriceCents: number; totalDurationMinutes: number } };
export type ClientPackage = { id: string; remainingCredits: number; totalCredits: number; expiresAt: string; status: string; package: { name: string; serviceId: string } };
export type Appointment = { id: string; clientId: string | null; startAt: string; endAt: string; totalDurationMinutes: number; totalPriceCents: number; status: string; clientPackageId: string | null; barberId: string; barber: { id: string; displayName: string }; services: { serviceId: string; serviceNameSnapshot: string }[] };
export class ApiError extends Error {
  constructor(public code: string, message: string, public issues: { path: string; message: string }[] = []) { super(message); }
}
export async function api<T>(url: string, body?: unknown, signal?: AbortSignal): Promise<T> {
  const response = await fetch(url, { method: body === undefined ? "GET" : "POST", cache: "no-store", signal,
    ...(body === undefined ? {} : { headers: { "Content-Type": "application/json" }, body: JSON.stringify(body) }) });
  const data = await response.json();
  if (!response.ok) throw new ApiError(data.error?.code ?? "NETWORK_ERROR", data.error?.message ?? "Não foi possível concluir. Tente novamente.", data.error?.issues);
  return data as T;
}
export const money = (cents: number) => new Intl.NumberFormat("pt-BR", { style: "currency", currency: "BRL" }).format(cents / 100);
export const localDate = (date = new Date()) => new Intl.DateTimeFormat("en-CA", { timeZone: "America/Sao_Paulo", year: "numeric", month: "2-digit", day: "2-digit" }).format(date);
export const dateTime = (value: string) => new Intl.DateTimeFormat("pt-BR", { timeZone: "America/Sao_Paulo", dateStyle: "full", timeStyle: "short" }).format(new Date(value));
export const shortDate = (value: string) => new Intl.DateTimeFormat("pt-BR", { timeZone: "America/Sao_Paulo", dateStyle: "short" }).format(new Date(value));
export const errorMessage = (error: unknown) => error instanceof Error ? error.message : "Não foi possível conectar. Tente novamente.";
export const DRAFT_KEY = "minimal.booking.v1";
export type Role = "CLIENT" | "BARBER" | "ADMIN";
export type SessionUser = { id: string; name?: string | null; email?: string | null; role: Role };
/** The Auth.js session as the browser sees it right now (null when signed out). */
export async function currentUser(): Promise<SessionUser | null> {
  const session = await fetch("/api/auth/session", { cache: "no-store" }).then((r) => r.json()).catch(() => null) as { user?: SessionUser } | null;
  return session?.user?.id ? { ...session.user, role: session.user.role ?? "CLIENT" } : null;
}
/** Where the "Minha Conta" button leads for this visitor. */
export const accountHref = (user?: SessionUser | null) => !user ? "/entrar" : user.role === "CLIENT" ? "/minha-conta" : "/painel";
/** Where to land after login: staff (ADMIN/BARBER) with no target, "/" or "/minha-conta" go to the panel; explicit targets are kept. */
export const postLoginTarget = (role: Role, target?: string | null) => {
  const generic = !target || target === "/" || target === "/minha-conta";
  return generic ? (role === "CLIENT" ? "/minha-conta" : "/painel") : target;
};
export const firstName =(name?: string | null) => name?.trim().split(/\s+/)[0] ?? "";
