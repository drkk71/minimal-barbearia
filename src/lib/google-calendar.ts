import { createCipheriv, createDecipheriv, createHash, createHmac, randomBytes, timingSafeEqual } from "node:crypto";
import type { BarberProfile } from "@prisma/client";
import { prisma } from "@/lib/prisma";

const DEV_FALLBACK_SECRET = "minimal-local-dev-secret";
/**
 * Key material for token encryption and OAuth state signing. Production must define AUTH_SECRET:
 * a fixed fallback there would let anyone who reads this repository decrypt stored Google tokens.
 */
export function calendarSecret() {
  const value = process.env.AUTH_SECRET;
  if (value && value.trim()) return value;
  if (process.env.NODE_ENV === "production")
    throw new Error("AUTH_SECRET ausente: defina AUTH_SECRET em produção para proteger os tokens do Google Agenda.");
  return DEV_FALLBACK_SECRET;
}
const secret = calendarSecret;
const key = () => createHash("sha256").update(secret()).digest();
export const isGoogleCalendarConfigured = () => Boolean(process.env.GOOGLE_CLIENT_ID && process.env.GOOGLE_CLIENT_SECRET);
export function encryptToken(token: string) {
  const iv = randomBytes(12), cipher = createCipheriv("aes-256-gcm", key(), iv);
  const encrypted = Buffer.concat([cipher.update(token, "utf8"), cipher.final()]);
  return ["v1", iv.toString("base64url"), cipher.getAuthTag().toString("base64url"), encrypted.toString("base64url")].join(".");
}
export function decryptToken(value: string) {
  const [version, iv, tag, encrypted, extra] = value.split(".");
  if (version !== "v1" || !iv || !tag || !encrypted || extra) throw new Error("Invalid encrypted token");
  const decipher = createDecipheriv("aes-256-gcm", key(), Buffer.from(iv, "base64url"));
  decipher.setAuthTag(Buffer.from(tag, "base64url"));
  return Buffer.concat([decipher.update(Buffer.from(encrypted, "base64url")), decipher.final()]).toString("utf8");
}
type OAuthState = { barberId: string; userId: string; exp: number; nonce: string };
export function signOAuthState(input: { barberId: string; userId: string }) {
  const payload = Buffer.from(JSON.stringify({ ...input, exp: Date.now() + 15 * 60000, nonce: randomBytes(24).toString("base64url") })).toString("base64url");
  return `${payload}.${createHmac("sha256", secret()).update(payload).digest("base64url")}`;
}
export function verifyOAuthState(value: string): OAuthState | null {
  try {
    const [payload, signature, extra] = value.split(".");
    if (!payload || !signature || extra) return null;
    const expected = createHmac("sha256", secret()).update(payload).digest();
    const actual = Buffer.from(signature, "base64url");
    if (actual.length !== expected.length || !timingSafeEqual(expected, actual)) return null;
    const state = JSON.parse(Buffer.from(payload, "base64url").toString()) as OAuthState;
    return typeof state.barberId === "string" && typeof state.userId === "string" && typeof state.nonce === "string" &&
      Number.isFinite(state.exp) && state.exp > Date.now() && state.exp <= Date.now() + 15 * 60000 ? state : null;
  } catch { return null; }
}

/** Bound every upstream call so Google cannot indefinitely hold a booking response. */
export const googleFetch = (url: string, init?: RequestInit) => fetch(url, { ...init, signal: AbortSignal.timeout(8000) });
export async function getGoogleAccessToken(barber: BarberProfile) {
  if (barber.googleAccessToken && barber.googleTokenExpiresAt && barber.googleTokenExpiresAt.getTime() > Date.now() + 120000)
    return decryptToken(barber.googleAccessToken);
  if (!barber.googleRefreshToken) throw new Error("Reconnect required");
  const response = await googleFetch("https://oauth2.googleapis.com/token", { method: "POST", body: new URLSearchParams({
    client_id: process.env.GOOGLE_CLIENT_ID!, client_secret: process.env.GOOGLE_CLIENT_SECRET!,
    grant_type: "refresh_token", refresh_token: decryptToken(barber.googleRefreshToken),
  }) });
  if (!response.ok) throw new Error("Refresh failed");
  const tokens = await response.json();
  if (typeof tokens.access_token !== "string" || !Number.isFinite(tokens.expires_in)) throw new Error("Invalid refresh response");
  await prisma.barberProfile.update({ where: { id: barber.id }, data: {
    googleAccessToken: encryptToken(tokens.access_token), googleTokenExpiresAt: new Date(Date.now() + tokens.expires_in * 1000),
    ...(tokens.refresh_token ? { googleRefreshToken: encryptToken(tokens.refresh_token) } : {}),
  } });
  return tokens.access_token as string;
}
type EventAppointment = {
  guestName: string | null; guestPhone: string | null; client: { name: string | null; phone: string | null } | null;
  services: { serviceNameSnapshot: string }[]; startAt: Date; endAt: Date;
  totalDurationMinutes: number; totalPriceCents: number; status: string;
};
function localISO(date: Date) {
  const parts = new Intl.DateTimeFormat("en-CA", { timeZone: "America/Sao_Paulo", year: "numeric", month: "2-digit", day: "2-digit",
    hour: "2-digit", minute: "2-digit", second: "2-digit", hourCycle: "h23", timeZoneName: "longOffset" }).formatToParts(date);
  const p = (type: string) => parts.find(x => x.type === type)?.value;
  return `${p("year")}-${p("month")}-${p("day")}T${p("hour")}:${p("minute")}:${p("second")}${p("timeZoneName")?.replace("GMT", "") || "+00:00"}`;
}
export function formatAppointmentEventPayload(a: EventAppointment) {
  const name = a.client?.name || a.guestName || "Cliente", phone = a.client?.phone || a.guestPhone;
  const services = a.services.map(s => s.serviceNameSnapshot).join(", ");
  return {
    summary: `Minimal — ${services} · ${name}`,
    location: "Minimal Barbearia — Rua Fernão Dias, 308A, Centro, Perdões/MG",
    description: [`Cliente: ${name}`, phone ? `Telefone: ${phone}` : null, `Serviços: ${services}`,
      `Duração: ${a.totalDurationMinutes} minutos`, `Valor: ${new Intl.NumberFormat("pt-BR", { style: "currency", currency: "BRL" }).format(a.totalPriceCents / 100)}`,
      "Pagamento presencial na barbearia", `Status: ${a.status}`].filter(Boolean).join("\n"),
    start: { dateTime: localISO(a.startAt), timeZone: "America/Sao_Paulo" },
    end: { dateTime: localISO(a.endAt), timeZone: "America/Sao_Paulo" },
    reminders: { useDefault: false, overrides: [{ method: "popup", minutes: 15 }] },
  };
}
async function recordError(barberId: string) {
  try { await prisma.barberProfile.update({ where: { id: barberId }, data: { googleCalendarSyncError: "Não foi possível sincronizar com o Google Agenda. Tente sincronizar novamente ou reconecte sua conta." } }); } catch { /* A database outage must not invalidate a saved reservation. */ }
}
async function syncAppointment(id: string, operation: "create" | "reschedule" | "cancel", sourceBarberId?: string) {
  let barberId: string | undefined;
  try {
    if (!isGoogleCalendarConfigured()) return false;
    const a = await prisma.appointment.findUnique({ where: { id }, include: { barber: true, client: { select: { name: true, phone: true } }, services: true } });
    if (!a) return false;
    barberId = sourceBarberId || a.barberId;
    const barber = sourceBarberId ? await prisma.barberProfile.findUnique({ where: { id: sourceBarberId } }) : a.barber;
    if (!barber?.googleCalendarConnected) return false;
    if (operation !== "cancel" && !["CONFIRMED", "IN_PROGRESS"].includes(a.status)) return false;
    if (operation === "cancel" && !a.googleEventId) return true;
    const token = await getGoogleAccessToken(barber);
    const base = `https://www.googleapis.com/calendar/v3/calendars/${encodeURIComponent(barber.googleCalendarId || "primary")}/events`;
    // Stable event ids make retries/concurrent sync calls idempotent, including after a lost response.
    const eventId = a.googleEventId || createHash("sha256").update(`minimal:${a.barberId}:${a.id}`).digest("hex");
    const creating = operation !== "cancel" && !a.googleEventId;
    let response = await googleFetch(creating ? base : `${base}/${encodeURIComponent(eventId)}`, {
      method: operation === "cancel" ? "DELETE" : creating ? "POST" : "PATCH",
      headers: { Authorization: `Bearer ${token}`, "Content-Type": "application/json" },
      ...(operation === "cancel" ? {} : { body: JSON.stringify({ ...formatAppointmentEventPayload(a), ...(creating ? { id: eventId } : {}) }) }),
    });
    if (creating && response.status === 409) response = await googleFetch(`${base}/${eventId}`, {
      method: "PATCH", headers: { Authorization: `Bearer ${token}`, "Content-Type": "application/json" }, body: JSON.stringify(formatAppointmentEventPayload(a)),
    });
    if (!response.ok && !(operation === "cancel" && [404, 410].includes(response.status))) throw new Error("Calendar request failed");
    const remoteId = operation === "cancel" ? null : (await response.json()).id;
    if (operation !== "cancel" && typeof remoteId !== "string") throw new Error("Invalid event response");
    await prisma.appointment.update({ where: { id }, data: { googleEventId: remoteId } });
    await prisma.barberProfile.update({ where: { id: barberId }, data: { googleCalendarSyncError: null } });
    return true;
  } catch { if (barberId) await recordError(barberId); return false; }
}
export const syncAppointmentCreated = (id: string) => syncAppointment(id, "create");
export async function syncAppointmentRescheduled(id: string, previousBarberId?: string) {
  try {
    if (!isGoogleCalendarConfigured()) return false;
    if (previousBarberId) {
      const current = await prisma.appointment.findUnique({ where: { id }, select: { barberId: true, googleEventId: true } });
      if (current && current.barberId !== previousBarberId && current.googleEventId) {
        // Reassignment removes the event from its original Google account first.
        if (!await syncAppointment(id, "cancel", previousBarberId)) return false;
      }
    }
    return await syncAppointment(id, "reschedule");
  } catch { return false; }
}
export const syncAppointmentCancelled = (id: string) => syncAppointment(id, "cancel");
export async function syncBarberUpcomingAppointments(barberId: string) {
  const result = { synced: 0, failed: 0 };
  try {
    if (!isGoogleCalendarConfigured()) return result;
    const appointments = await prisma.appointment.findMany({ where: { barberId, startAt: { gte: new Date() },
      status: { in: ["CONFIRMED", "IN_PROGRESS"] }, googleEventId: null }, select: { id: true } });
    for (const a of appointments) { if (await syncAppointmentCreated(a.id)) result.synced++; else result.failed++; }
    if (result.failed) await recordError(barberId);
  } catch { result.failed++; await recordError(barberId); }
  return result;
}
