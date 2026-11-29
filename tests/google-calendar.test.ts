import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
const db = vi.hoisted(() => ({ $transaction: vi.fn(), user: { findUnique: vi.fn() }, appointment: { findUnique: vi.fn(), findMany: vi.fn(), update: vi.fn(), updateMany: vi.fn() }, barberProfile: { findUnique: vi.fn(), findMany: vi.fn(), update: vi.fn() } }));
const hooks = vi.hoisted(() => ({ after: vi.fn() }));
vi.mock("next/server", async (original) => ({ ...await original<typeof import("next/server")>(), after: hooks.after }));
const session = vi.hoisted(() => ({ auth: vi.fn() }));
vi.mock("@/auth", () => session);
vi.mock("@/lib/prisma", () => ({ prisma: db }));
import { calendarSecret, encryptToken, decryptToken, signOAuthState, verifyOAuthState, formatAppointmentEventPayload, syncAppointmentCreated, syncAppointmentRescheduled, syncAppointmentCancelled, syncBarberUpcomingAppointments } from "@/lib/google-calendar";
import { GET as status } from "@/app/api/google-calendar/status/route";
import { GET as connect } from "@/app/api/google-calendar/connect/route";
import { GET as callback } from "@/app/api/google-calendar/callback/route";
import { POST as disconnect } from "@/app/api/google-calendar/disconnect/route";
import { NextRequest } from "next/server";
const appointment = {
  id: "a1", barberId: "b1", googleEventId: null, guestName: "João", guestPhone: "123", client: null,
  startAt: new Date("2026-12-01T13:00:00Z"), endAt: new Date("2026-12-01T13:30:00Z"),
  totalDurationMinutes: 30, totalPriceCents: 3500, status: "CONFIRMED",
  services: [{ serviceNameSnapshot: "Corte" }],
  barber: { id: "b1", googleCalendarConnected: true, googleCalendarId: "primary", googleAccessToken: "", googleRefreshToken: null, googleTokenExpiresAt: new Date(Date.now() + 3600000) },
};
beforeEach(() => { vi.clearAllMocks(); vi.stubEnv("GOOGLE_CLIENT_ID", "client"); vi.stubEnv("GOOGLE_CLIENT_SECRET", "secret"); db.barberProfile.update.mockResolvedValue({}); db.appointment.update.mockResolvedValue({}); });
afterEach(() => { vi.unstubAllGlobals(); vi.unstubAllEnvs(); vi.useRealTimers(); });
describe("Google Calendar security and event data", () => {
  it("encrypts with authenticated randomized encryption and rejects tampering", () => {
    const token = encryptToken("private-token");
    expect(token).not.toContain("private-token"); expect(decryptToken(token)).toBe("private-token");
    expect(encryptToken("private-token")).not.toBe(token);
    const parts = token.split("."); parts[2] = Buffer.alloc(16).toString("base64url");
    expect(() => decryptToken(parts.join("."))).toThrow();
  });
  it("validates signatures and rejects expired or forged state", () => {
    vi.useFakeTimers(); const state = signOAuthState({ barberId: "b1", userId: "u1" });
    expect(verifyOAuthState(state)).toMatchObject({ barberId: "b1", userId: "u1" });
    expect(verifyOAuthState(state + "x")).toBeNull();
    vi.advanceTimersByTime(15 * 60 * 1000); expect(verifyOAuthState(state)).toBeNull();
  });
  it("includes local times, customer, price and a 15 minute reminder", () => {
    const event = formatAppointmentEventPayload(appointment);
    expect(event.summary).toBe("Minimal — Corte · João");
    expect(event.start).toEqual({ dateTime: "2026-12-01T10:00:00-03:00", timeZone: "America/Sao_Paulo" });
    expect(event.reminders.overrides).toEqual([{ method: "popup", minutes: 15 }]);
    expect(event.description).toContain("35,00"); expect(event.description).toContain("123");
  });
});
describe("Google failure isolation", () => {
  it("does not touch the database when unconfigured", async () => {
    vi.stubEnv("GOOGLE_CLIENT_ID", ""); expect(await syncAppointmentCreated("a1")).toBe(false);
    expect(await syncBarberUpcomingAppointments("b1")).toEqual({ synced: 0, failed: 0 });
    expect(db.appointment.findUnique).not.toHaveBeenCalled();
  });
  it("records a friendly error without throwing on Google failure", async () => {
    db.appointment.findUnique.mockResolvedValue({ ...appointment, barber: { ...appointment.barber, googleAccessToken: encryptToken("token") } });
    vi.stubGlobal("fetch", vi.fn().mockResolvedValue(new Response("private upstream error", { status: 500 })));
    expect(await syncAppointmentCreated("a1")).toBe(false);
    expect(db.barberProfile.update).toHaveBeenCalledWith(expect.objectContaining({ data: { googleCalendarSyncError: expect.any(String) } }));
  });
  it("also isolates database failures while recording errors", async () => {
    db.appointment.findUnique.mockRejectedValue(new Error("db down")); db.barberProfile.update.mockRejectedValue(new Error("db down"));
    await expect(syncAppointmentCreated("a1")).resolves.toBe(false);
  });
  it("saves the remote id and clears errors after creation", async () => {
    db.appointment.findUnique.mockResolvedValue({ ...appointment, barber: { ...appointment.barber, googleAccessToken: encryptToken("token") } });
    vi.stubGlobal("fetch", vi.fn().mockResolvedValue(Response.json({ id: "event1" })));
    expect(await syncAppointmentCreated("a1")).toBe(true);
    expect(db.appointment.update).toHaveBeenCalledWith({ where: { id: "a1" }, data: { googleEventId: "event1" } });
  });
  it("ignores an already deleted remote event", async () => {
    db.appointment.findUnique.mockResolvedValue({ ...appointment, googleEventId: "event1", barber: { ...appointment.barber, googleAccessToken: encryptToken("token") } });
    vi.stubGlobal("fetch", vi.fn().mockResolvedValue(new Response(null, { status: 410 })));
    expect(await syncAppointmentCancelled("a1")).toBe(true);
    expect(db.appointment.update).toHaveBeenCalledWith({ where: { id: "a1" }, data: { googleEventId: null } });
  });
  it("renews an expiring token and only persists encrypted credentials", async () => {
    db.appointment.findUnique.mockResolvedValue({ ...appointment, barber: { ...appointment.barber, googleAccessToken: encryptToken("old"), googleRefreshToken: encryptToken("refresh"), googleTokenExpiresAt: new Date() } });
    const fetch = vi.fn().mockResolvedValueOnce(Response.json({ access_token: "new-private-token", expires_in: 3600 })).mockResolvedValueOnce(Response.json({ id: "event1" }));
    vi.stubGlobal("fetch", fetch);
    expect(await syncAppointmentCreated("a1")).toBe(true);
    expect(fetch.mock.calls[0][1].body.get("refresh_token")).toBe("refresh");
    const saved = db.barberProfile.update.mock.calls[0][0].data.googleAccessToken;
    expect(saved).not.toContain("new-private-token"); expect(decryptToken(saved)).toBe("new-private-token");
  });
  it("patches an existing event on reschedule", async () => {
    db.appointment.findUnique.mockResolvedValue({ ...appointment, googleEventId: "remote", barber: { ...appointment.barber, googleAccessToken: encryptToken("token") } });
    const fetch = vi.fn().mockResolvedValue(Response.json({ id: "remote" })); vi.stubGlobal("fetch", fetch);
    expect(await syncAppointmentRescheduled("a1")).toBe(true);
    expect(fetch.mock.calls[0][1].method).toBe("PATCH");
  });
  it("moves an event between the original and new barber accounts", async () => {
    const barber = { ...appointment.barber, googleAccessToken: encryptToken("new-barber-token") };
    db.barberProfile.findUnique.mockResolvedValue({ ...barber, id: "old-barber", googleAccessToken: encryptToken("old-barber-token") });
    db.appointment.findUnique.mockResolvedValueOnce({ barberId: "b1", googleEventId: "old-event" })
      .mockResolvedValueOnce({ ...appointment, googleEventId: "old-event", barber })
      .mockResolvedValueOnce({ ...appointment, barber });
    const fetch = vi.fn().mockResolvedValueOnce(new Response(null, { status: 204 })).mockResolvedValueOnce(Response.json({ id: "new-event" }));
    vi.stubGlobal("fetch", fetch);
    expect(await syncAppointmentRescheduled("a1", "old-barber")).toBe(true);
    expect(fetch.mock.calls.map(c => c[1].method)).toEqual(["DELETE", "POST"]);
    expect(fetch.mock.calls.map(c => c[1].headers.Authorization)).toEqual(["Bearer old-barber-token", "Bearer new-barber-token"]);
  });
  it("counts failed and successful upcoming syncs", async () => {
    db.appointment.findMany.mockResolvedValue([{ id: "a1" }, { id: "a2" }]);
    db.appointment.findUnique.mockResolvedValue({ ...appointment, barber: { ...appointment.barber, googleAccessToken: encryptToken("token") } });
    vi.stubGlobal("fetch", vi.fn().mockResolvedValueOnce(Response.json({ id: "event1" })).mockResolvedValueOnce(new Response(null, { status: 503 })));
    expect(await syncBarberUpcomingAppointments("b1")).toEqual({ synced: 1, failed: 1 });
  });
});
describe("OAuth access control", () => {
  const req = (url: string) => new Request(`https://minimal.test${url}`);
  it("requires authentication and a current staff role", async () => {
    session.auth.mockResolvedValue(null);
    expect((await status(req("/api/google-calendar/status"), undefined)).status).toBe(401);
    session.auth.mockResolvedValue({ user: { id: "u1", role: "ADMIN" } });
    db.user.findUnique.mockResolvedValue({ id: "u1", role: "CLIENT" });
    expect((await status(req("/api/google-calendar/status"), undefined)).status).toBe(403);
  });
  it("limits a barber to their profile and omits secrets", async () => {
    session.auth.mockResolvedValue({ user: { id: "u1" } }); db.user.findUnique.mockResolvedValue({ id: "u1", role: "BARBER" });
    db.barberProfile.findMany.mockResolvedValue([{ id: "b1", displayName: "João", slug: "joao", googleCalendarConnected: true, googleCalendarEmail: "j@example.test", googleCalendarId: "primary", googleCalendarSyncError: null, googleAccessToken: "must-not-leak" }]);
    const result = await status(req("/api/google-calendar/status"), undefined);
    expect(db.barberProfile.findMany.mock.calls[0][0].where).toEqual({ isActive: true, userId: "u1" });
    expect(await result.text()).not.toContain("must-not-leak");
    db.barberProfile.findUnique.mockResolvedValue({ id: "b2", userId: "u2" });
    expect((await connect(req("/api/google-calendar/connect?barberId=b2"), undefined)).status).toBe(403);
  });
  it("sets a secure browser-bound state cookie and requests offline consent", async () => {
    session.auth.mockResolvedValue({ user: { id: "u1" } }); db.user.findUnique.mockResolvedValue({ id: "u1", role: "ADMIN" });
    db.barberProfile.findUnique.mockResolvedValue({ id: "b1", userId: "u2" });
    const response = await connect(req("/api/google-calendar/connect?barberId=b1"), undefined);
    const location = new URL(response.headers.get("location")!);
    expect(location.searchParams.get("access_type")).toBe("offline");
    expect(location.searchParams.get("prompt")).toBe("consent");
    expect(verifyOAuthState(location.searchParams.get("state")!)).toMatchObject({ barberId: "b1", userId: "u1" });
    expect(response.headers.get("set-cookie")).toContain("HttpOnly"); expect(response.headers.get("set-cookie")).toContain("Secure");
  });
  it("rejects a callback without its matching browser cookie and clears state", async () => {
    const response = await callback(new NextRequest(`https://minimal.test/api/google-calendar/callback?code=fake&state=${signOAuthState({ barberId: "b1", userId: "u1" })}`));
    expect(response.headers.get("location")).toContain("googleCalendar=error");
    expect(response.headers.get("set-cookie")).toContain("Max-Age=0");
  });
  it("exchanges a valid code, encrypts both tokens and schedules upcoming sync", async () => {
    const state = signOAuthState({ barberId: "b1", userId: "u1" });
    session.auth.mockResolvedValue({ user: { id: "u1" } }); db.user.findUnique.mockResolvedValue({ id: "u1", role: "BARBER" });
    db.barberProfile.findUnique.mockResolvedValue({ id: "b1", userId: "u1", googleRefreshToken: null });
    db.$transaction.mockImplementation((run: (tx: typeof db) => unknown) => run(db));
    vi.stubGlobal("fetch", vi.fn().mockResolvedValueOnce(Response.json({ access_token: "private-access", refresh_token: "private-refresh", expires_in: 3600, scope: "https://www.googleapis.com/auth/calendar.events" }))
      .mockResolvedValueOnce(Response.json({ email: "barber@example.test" })));
    const response = await callback(new NextRequest(`https://minimal.test/api/google-calendar/callback?code=valid&state=${state}`, { headers: { cookie: `minimal_gcal_state=${state}` } }));
    expect(response.headers.get("location")).toContain("googleCalendar=connected");
    const data = db.barberProfile.update.mock.calls[0][0].data;
    expect(decryptToken(data.googleAccessToken)).toBe("private-access"); expect(decryptToken(data.googleRefreshToken)).toBe("private-refresh");
    expect(data.googleCalendarId).toBe("primary"); expect(hooks.after).toHaveBeenCalledOnce();
  });
  it("disconnects locally even when Google revocation fails", async () => {
    session.auth.mockResolvedValue({ user: { id: "u1" } }); db.user.findUnique.mockResolvedValue({ id: "u1", role: "BARBER" });
    db.barberProfile.findUnique.mockResolvedValue({ id: "b1", userId: "u1", googleRefreshToken: encryptToken("refresh") });
    db.$transaction.mockResolvedValue([]); vi.stubGlobal("fetch", vi.fn().mockRejectedValue(new Error("network unavailable")));
    const response = await disconnect(new Request("https://minimal.test/api/google-calendar/disconnect", { method: "POST", body: JSON.stringify({ barberId: "b1" }), headers: { "Content-Type": "application/json" } }), undefined);
    expect(await response.json()).toEqual({ ok: true });
    expect(db.barberProfile.update.mock.calls[0][0].data).toMatchObject({ googleCalendarConnected: false, googleAccessToken: null, googleRefreshToken: null });
    expect(db.appointment.updateMany).toHaveBeenCalledWith({ where: { barberId: "b1" }, data: { googleEventId: null } });
  });
});
describe("AUTH_SECRET is mandatory in production", () => {
  it("throws an explicit error in production when AUTH_SECRET is missing, empty or blank — no fixed fallback", () => {
    vi.stubEnv("NODE_ENV", "production");
    for (const value of [undefined, "", "   "]) {
      vi.stubEnv("AUTH_SECRET", value);
      expect(() => calendarSecret()).toThrow(/AUTH_SECRET/);
      expect(() => encryptToken("private-token")).toThrow(/AUTH_SECRET/);
      expect(() => signOAuthState({ barberId: "b1", userId: "u1" })).toThrow(/AUTH_SECRET/);
      expect(verifyOAuthState("a.b")).toBeNull();
    }
  });
  it("uses the configured AUTH_SECRET in production and keys depend on it", () => {
    vi.stubEnv("NODE_ENV", "production"); vi.stubEnv("AUTH_SECRET", "prod-secret-A");
    expect(calendarSecret()).toBe("prod-secret-A");
    const token = encryptToken("private-token");
    expect(decryptToken(token)).toBe("private-token");
    vi.stubEnv("AUTH_SECRET", "prod-secret-B");
    expect(() => decryptToken(token)).toThrow(); // a different secret cannot read the token
  });
  it("keeps the local fallback only outside production", () => {
    vi.stubEnv("NODE_ENV", "development"); vi.stubEnv("AUTH_SECRET", undefined);
    expect(calendarSecret()).toBe("minimal-local-dev-secret");
    expect(decryptToken(encryptToken("t"))).toBe("t");
  });
});
