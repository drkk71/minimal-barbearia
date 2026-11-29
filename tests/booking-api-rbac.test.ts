import { afterAll, beforeAll, beforeEach, describe, expect, it, vi } from "vitest";
const { mockAuth } = vi.hoisted(() => ({ mockAuth: vi.fn() }));
vi.mock("@/auth", () => ({ auth: mockAuth }));

import { prisma } from "../src/lib/prisma";
import * as appointmentsRoute from "../src/app/api/appointments/route";
import * as appointmentRoute from "../src/app/api/appointments/[id]/route";
import * as cancelRoute from "../src/app/api/appointments/[id]/cancel/route";
import * as rescheduleRoute from "../src/app/api/appointments/[id]/reschedule/route";
import * as statusRoute from "../src/app/api/appointments/[id]/status/route";
import * as availabilityRoute from "../src/app/api/availability/route";
import * as servicesRoute from "../src/app/api/services/route";
import * as mePackagesRoute from "../src/app/api/me/packages/route";
import * as workingHoursRoute from "../src/app/api/barbers/[barberId]/working-hours/route";
import * as extraRoute from "../src/app/api/barbers/[barberId]/extra-availability/route";
import * as extraItemRoute from "../src/app/api/barbers/[barberId]/extra-availability/[id]/route";
import * as blocksRoute from "../src/app/api/barbers/[barberId]/time-blocks/route";
import * as adminServicesRoute from "../src/app/api/admin/services/route";
import * as adminServiceRoute from "../src/app/api/admin/services/[id]/route";
import * as adminPromotionsRoute from "../src/app/api/admin/promotions/route";
import * as adminPackagesRoute from "../src/app/api/admin/packages/route";
import * as adminClientPackagesRoute from "../src/app/api/admin/client-packages/route";
import * as adminAdjustRoute from "../src/app/api/admin/client-packages/[id]/adjust/route";
import * as adminTeamRoute from "../src/app/api/admin/team/route";
import * as adminSettingsRoute from "../src/app/api/admin/settings/route";
import * as adminClientsRoute from "../src/app/api/admin/clients/route";
import { activateClientPackage } from "../src/lib/booking/packages";
import { at, cleanupTestData, createClient, packageId, seedActors, serviceIds, TEST_PROMO_PREFIX } from "./helpers/fixtures";

type Ctx = { params: Promise<Record<string, string>> };
const noCtx = { params: Promise.resolve({}) } as Ctx;
const ctxOf = (params: Record<string, string>) => ({ params: Promise.resolve(params) }) as Ctx;
const req = (path: string, method = "GET", body?: unknown) =>
  new Request(`http://localhost${path}`, { method, ...(body === undefined ? {} : { body: JSON.stringify(body), headers: { "content-type": "application/json" } }) });
const as = (user: { id: string } | null) => mockAuth.mockResolvedValue(user ? { user: { id: user.id, role: "ADMIN" } } : null); // role in JWT is ignored
type Handler = (r: Request, c: Ctx) => Promise<Response>;
const call = async (handler: unknown, request: Request, context: Ctx = noCtx) => {
  const res = await (handler as Handler)(request, context);
  const text = await res.text();
  return { status: res.status, body: text ? JSON.parse(text) : null };
};

let ctx: Awaited<ReturnType<typeof seedActors>>;
let client: Awaited<ReturnType<typeof createClient>>;
let stranger: Awaited<ReturnType<typeof createClient>>;
// Route handlers read the real clock: pin only `Date` (timers stay real) inside the 90-day booking
// horizon of the 2099-06 slots below, so the server-side horizon check applies exactly as in production.
const CLOCK = new Date("2099-05-15T12:00:00Z");
beforeAll(async () => {
  vi.useFakeTimers({ toFake: ["Date"], now: CLOCK });
  await cleanupTestData();
  ctx = await seedActors();
  [client, stranger] = await Promise.all([createClient("api-client"), createClient("api-stranger")]);
});
beforeEach(() => mockAuth.mockReset());
afterAll(async () => { await cleanupTestData(); await prisma.$disconnect(); vi.useRealTimers(); });

describe("public booking endpoints (no login barrier before choosing)", () => {
  it("GET /api/services and /api/availability work anonymously", async () => {
    as(null);
    const services = await call(servicesRoute.GET, req("/api/services"));
    expect(services.status).toBe(200);
    expect(services.body.services).toHaveLength(18);
    const [corte, barba] = await serviceIds("Corte", "Barba");
    const res = await call(availabilityRoute.GET, req(`/api/availability?date=2099-06-01&barber=any&services=${corte},${barba}`));
    expect(res.status).toBe(200);
    expect(res.body.durationMinutes).toBe(60);
    expect(res.body.quote.totalPriceCents).toBe(5000); // Monday: Corte 3000 + Barba 2000
    expect(res.body.quote.lines.map((line: { priceCents: number }) => line.priceCents)).toEqual([3000, 2000]);
    expect(res.body.timezone).toBe("America/Sao_Paulo");
    expect(res.body.slots[0]).toMatchObject({ time: "08:00" });
    const bad = await call(availabilityRoute.GET, req("/api/availability?date=2099-02-30&services=x"));
    expect(bad.status).toBe(400);
    expect(bad.body.error.code).toBe("INVALID_INPUT");
  });

  it("POST /api/appointments requires login (401) and validates input (400)", async () => {
    as(null);
    expect((await call(appointmentsRoute.POST, req("/api/appointments", "POST", {}))).status).toBe(401);
    as(client.user);
    const res = await call(appointmentsRoute.POST, req("/api/appointments", "POST", { barberId: "any", serviceIds: [], startAt: "amanhã" }));
    expect(res.status).toBe(400);
    expect(res.body.error.issues.length).toBeGreaterThan(0);
  });

  it("two simultaneous POST /api/appointments → 201 + 409 SLOT_UNAVAILABLE", async () => {
    const [corte] = await serviceIds("Corte");
    const body = { barberId: ctx.gustavo.id, serviceIds: [corte], startAt: at("2099-06-02", "10:00").toISOString() };
    mockAuth.mockResolvedValueOnce({ user: { id: client.user.id } }).mockResolvedValueOnce({ user: { id: stranger.user.id } });
    const results = await Promise.all([
      call(appointmentsRoute.POST, req("/api/appointments", "POST", body)), call(appointmentsRoute.POST, req("/api/appointments", "POST", body))]);
    expect(results.map((r) => r.status).sort()).toEqual([201, 409]);
    expect(results.find((r) => r.status === 409)!.body.error.code).toBe("SLOT_UNAVAILABLE");
  });
});

describe("RBAC — BARBER (Gustavo) is confined to his own agenda and never reaches ADMIN routes", () => {
  it("403 on every ADMIN route, even with a forged ADMIN role in the session token", async () => {
    as(ctx.gustavoUser);
    const [corte] = await serviceIds("Corte");
    const checks = await Promise.all([
      call(adminServicesRoute.GET, req("/api/admin/services")),
      call(adminServicesRoute.POST, req("/api/admin/services", "POST", { name: "X", category: "Y", durationMinutes: 30, priceCents: 1 })),
      call(adminServiceRoute.PATCH, req(`/api/admin/services/${corte}`, "PATCH", { priceCents: 1 }), ctxOf({ id: corte })),
      call(adminPromotionsRoute.POST, req("/api/admin/promotions", "POST", {})),
      call(adminPackagesRoute.GET, req("/api/admin/packages")),
      call(adminClientPackagesRoute.POST, req("/api/admin/client-packages", "POST", {})),
      call(adminAdjustRoute.POST, req("/api/admin/client-packages/x/adjust", "POST", {}), ctxOf({ id: "x" })),
      call(adminTeamRoute.POST, req("/api/admin/team", "POST", {})),
      call(adminSettingsRoute.PATCH, req("/api/admin/settings", "PATCH", { slotIntervalMinutes: 5 })),
      call(adminClientsRoute.GET, req("/api/admin/clients?q=a")),
    ]);
    expect(checks.map((c) => c.status)).toEqual(Array(checks.length).fill(403));
    expect((await prisma.service.findUniqueOrThrow({ where: { id: corte } })).priceCents).toBe(3500);
    expect((await prisma.shopSettings.findUniqueOrThrow({ where: { id: "default" } })).slotIntervalMinutes).toBe(30);
  });

  it("403 on Thiago's schedule, blocks, extras, appointments and listing", async () => {
    const [corte] = await serviceIds("Corte");
    as(client.user);
    const thiagoAppt = await call(appointmentsRoute.POST, req("/api/appointments", "POST",
      { barberId: ctx.thiago.id, serviceIds: [corte], startAt: at("2099-06-03", "09:00").toISOString() }));
    expect(thiagoAppt.status).toBe(201);
    as(ctx.gustavoUser);
    const t = ctxOf({ barberId: ctx.thiago.id });
    const checks = await Promise.all([
      call(workingHoursRoute.GET, req(`/api/barbers/${ctx.thiago.id}/working-hours`), t),
      call(workingHoursRoute.PUT, req(`/api/barbers/${ctx.thiago.id}/working-hours`, "PUT",
        { days: [{ dayOfWeek: 1, startTime: "08:00", endTime: "09:00", isDayOff: false }] }), t),
      call(extraRoute.POST, req(`/api/barbers/${ctx.thiago.id}/extra-availability`, "POST", { date: "2099-06-07", startTime: "09:00", endTime: "10:00" }), t),
      call(blocksRoute.POST, req(`/api/barbers/${ctx.thiago.id}/time-blocks`, "POST", { date: "2099-06-03" }), t),
      call(statusRoute.PATCH, req(`/api/appointments/${thiagoAppt.body.appointment.id}/status`, "PATCH", { status: "NO_SHOW" }), ctxOf({ id: thiagoAppt.body.appointment.id })),
      call(cancelRoute.POST, req(`/api/appointments/${thiagoAppt.body.appointment.id}/cancel`, "POST", {}), ctxOf({ id: thiagoAppt.body.appointment.id })),
      call(appointmentRoute.GET, req(`/api/appointments/${thiagoAppt.body.appointment.id}`), ctxOf({ id: thiagoAppt.body.appointment.id })),
      call(appointmentsRoute.GET, req(`/api/appointments?barberId=${ctx.thiago.id}`)),
      call(appointmentsRoute.POST, req("/api/appointments", "POST",
        { barberId: ctx.thiago.id, serviceIds: [corte], startAt: at("2099-06-03", "11:00").toISOString(), guestName: "Balcão" })),
    ]);
    expect(checks.map((c) => c.status)).toEqual(Array(checks.length).fill(403));
    expect((await prisma.appointment.findUniqueOrThrow({ where: { id: thiagoAppt.body.appointment.id } })).status).toBe("CONFIRMED");
    const mon = await prisma.workingHours.findUniqueOrThrow({ where: { barberId_dayOfWeek: { barberId: ctx.thiago.id, dayOfWeek: 1 } } });
    expect(mon.endTime).toBe("20:00");
  });

  it("200/201 on his own agenda: schedule, extra opening (reflected in availability), block, status, walk-in", async () => {
    as(ctx.gustavoUser);
    const g = ctxOf({ barberId: ctx.gustavo.id });
    const current = await call(workingHoursRoute.GET, req(`/api/barbers/${ctx.gustavo.id}/working-hours`), g);
    expect(current.status).toBe(200);
    // Re-submit his real schedule unchanged: proves write access without altering the seed.
    const days = current.body.workingHours.map((d: Record<string, unknown>) => ({ dayOfWeek: d.dayOfWeek, startTime: d.startTime,
      endTime: d.endTime, breakStart: d.breakStart, breakEnd: d.breakEnd, isDayOff: d.isDayOff }));
    expect((await call(workingHoursRoute.PUT, req(`/api/barbers/${ctx.gustavo.id}/working-hours`, "PUT", { days }), g)).status).toBe(200);
    const invalid = await call(workingHoursRoute.PUT, req(`/api/barbers/${ctx.gustavo.id}/working-hours`, "PUT",
      { days: [{ dayOfWeek: 1, startTime: "10:00", endTime: "09:00", isDayOff: false }] }), g);
    expect(invalid.status).toBe(400);

    const extra = await call(extraRoute.POST, req(`/api/barbers/${ctx.gustavo.id}/extra-availability`, "POST",
      { date: "2099-06-07", startTime: "14:00", endTime: "16:00", reason: "Domingo extra" }), g);
    expect(extra.status).toBe(201);
    expect(extra.body.extraAvailability.date).toBe("2099-06-07");
    const [corte] = await serviceIds("Corte");
    as(null);
    const sunday = await call(availabilityRoute.GET, req(`/api/availability?date=2099-06-07&barber=gustavo&services=${corte}`));
    expect(sunday.body.slots.map((s: { time: string }) => s.time)).toEqual(["14:00", "14:30", "15:00", "15:30"]);
    as(ctx.gustavoUser);
    expect((await call(extraItemRoute.DELETE, req("/x", "DELETE"), ctxOf({ barberId: ctx.gustavo.id, id: extra.body.extraAvailability.id }))).status).toBe(204);
    expect((await call(blocksRoute.POST, req(`/api/barbers/${ctx.gustavo.id}/time-blocks`, "POST",
      { startAt: at("2099-06-04", "12:00").toISOString(), endAt: at("2099-06-04", "13:00").toISOString(), reason: "almoço livre" }), g)).status).toBe(201);

    const walkIn = await call(appointmentsRoute.POST, req("/api/appointments", "POST",
      { barberId: ctx.gustavo.id, serviceIds: [corte], startAt: at("2099-06-04", "08:15").toISOString(), guestName: "Balcão" }));
    expect(walkIn.status).toBe(201);
    const id = walkIn.body.appointment.id;
    expect((await call(statusRoute.PATCH, req(`/api/appointments/${id}/status`, "PATCH", { status: "IN_PROGRESS" }), ctxOf({ id }))).body.appointment.status).toBe("IN_PROGRESS");
    const mine = await call(appointmentsRoute.GET, req("/api/appointments"));
    expect(mine.status).toBe(200);
    expect(mine.body.appointments.every((a: { barberId: string }) => a.barberId === ctx.gustavo.id)).toBe(true);
  });
});

describe("RBAC — CLIENT only sees and changes their own data", () => {
  it("403 on another client's appointment (read, cancel, reschedule) and on staff/admin routes", async () => {
    const [corte] = await serviceIds("Corte");
    as(stranger.user);
    const theirs = await call(appointmentsRoute.POST, req("/api/appointments", "POST",
      { barberId: ctx.thiago.id, serviceIds: [corte], startAt: at("2099-06-08", "15:00").toISOString() }));
    const id = theirs.body.appointment.id;
    as(client.user);
    const checks = await Promise.all([
      call(appointmentRoute.GET, req(`/api/appointments/${id}`), ctxOf({ id })),
      call(cancelRoute.POST, req(`/api/appointments/${id}/cancel`, "POST", {}), ctxOf({ id })),
      call(rescheduleRoute.POST, req(`/api/appointments/${id}/reschedule`, "POST", { startAt: at("2099-06-08", "16:00").toISOString() }), ctxOf({ id })),
      call(statusRoute.PATCH, req(`/api/appointments/${id}/status`, "PATCH", { status: "COMPLETED" }), ctxOf({ id })),
      call(appointmentsRoute.POST, req("/api/appointments", "POST",
        { barberId: "any", serviceIds: [corte], startAt: at("2099-06-08", "17:00").toISOString(), clientId: stranger.user.id })),
      call(workingHoursRoute.GET, req("/x"), ctxOf({ barberId: ctx.gustavo.id })),
      call(adminServicesRoute.GET, req("/api/admin/services")),
    ]);
    expect(checks.map((c) => c.status)).toEqual(Array(checks.length).fill(403));
    expect((await prisma.appointment.findUniqueOrThrow({ where: { id } })).status).toBe("CONFIRMED");
  });

  it("lists only own appointments and own packages; manages own booking end to end", async () => {
    const [corte] = await serviceIds("Corte");
    await activateClientPackage(ctx.admin, { clientId: stranger.user.id, packageId: await packageId("Pacote 4 Cortes") });
    as(client.user);
    const created = await call(appointmentsRoute.POST, req("/api/appointments", "POST",
      { barberId: "any", serviceIds: [corte], startAt: at("2099-06-09", "10:00").toISOString() }));
    expect(created.status).toBe(201);
    const id = created.body.appointment.id;
    const list = await call(appointmentsRoute.GET, req("/api/appointments"));
    expect(list.body.appointments.length).toBeGreaterThan(0);
    expect(list.body.appointments.every((a: { clientId: string }) => a.clientId === client.user.id)).toBe(true);
    expect((await call(mePackagesRoute.GET, req("/api/me/packages"))).body.packages).toEqual([]);
    const moved = await call(rescheduleRoute.POST, req(`/api/appointments/${id}/reschedule`, "POST", { startAt: at("2099-06-09", "11:00").toISOString() }), ctxOf({ id }));
    expect(moved.status).toBe(200);
    const cancelled = await call(cancelRoute.POST, req(`/api/appointments/${id}/cancel`, "POST", { reason: "viagem" }), ctxOf({ id }));
    expect(cancelled.body.appointment.status).toBe("CANCELLED");
    as(stranger.user);
    expect((await call(mePackagesRoute.GET, req("/api/me/packages"))).body.packages[0]).toMatchObject({ remainingCredits: 4, status: "ACTIVE" });
  });
});

describe("ADMIN (Thiago) has full access", () => {
  it("manages services, promotions, packages, credits, team listing and settings", async () => {
    as(ctx.thiagoUser);
    expect((await call(adminServicesRoute.GET, req("/api/admin/services"))).body.services).toHaveLength(18);
    const [corte] = await serviceIds("Corte");
    const promo = await call(adminPromotionsRoute.POST, req("/api/admin/promotions", "POST", { title: `${TEST_PROMO_PREFIX} admin`, serviceId: corte,
      discountType: "PERCENT", discountValue: 10, startsAt: "2099-07-01T00:00:00-03:00", endsAt: "2099-07-31T23:59:59-03:00" }));
    expect(promo.status).toBe(201);
    const badPromo = await call(adminPromotionsRoute.POST, req("/api/admin/promotions", "POST", { title: `${TEST_PROMO_PREFIX} bad`, serviceId: corte,
      discountType: "PERCENT", discountValue: 150, startsAt: "2099-07-01T00:00:00Z", endsAt: "2099-06-01T00:00:00Z" }));
    expect(badPromo.status).toBe(400);
    const activated = await call(adminClientPackagesRoute.POST, req("/api/admin/client-packages", "POST",
      { clientId: client.user.id, packageId: await packageId("Pacote 4 Barbas"), notes: "pago em Pix" }));
    expect(activated.status).toBe(201);
    const adjusted = await call(adminAdjustRoute.POST, req("/x", "POST", { delta: -1, reason: "abatido no balcão" }), ctxOf({ id: activated.body.clientPackage.id }));
    expect(adjusted.body.clientPackage.remainingCredits).toBe(3);
    expect((await call(adminTeamRoute.GET, req("/api/admin/team"))).body.team.map((b: { slug: string }) => b.slug)).toEqual(["thiago", "gustavo"]);
    expect((await call(adminSettingsRoute.GET, req("/api/admin/settings"))).body.settings).toMatchObject({ slotIntervalMinutes: 30, timezone: "America/Sao_Paulo" });
    expect((await call(adminSettingsRoute.PATCH, req("/x", "PATCH", { slotIntervalMinutes: 7 }))).status).toBe(400);
    const anyAgenda = await call(workingHoursRoute.GET, req("/x"), ctxOf({ barberId: ctx.gustavo.id }));
    expect(anyAgenda.status).toBe(200);
    const all = await call(appointmentsRoute.GET, req(`/api/appointments?from=${at("2099-06-01", "00:00").toISOString()}&to=${at("2099-07-01", "00:00").toISOString()}`));
    expect(new Set(all.body.appointments.map((a: { barberId: string }) => a.barberId))).toEqual(new Set([ctx.thiago.id, ctx.gustavo.id]));
  });
});
