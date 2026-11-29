import { afterAll, beforeAll, beforeEach, describe, expect, it, vi } from "vitest";
const { mockAuth } = vi.hoisted(() => ({ mockAuth: vi.fn() }));
vi.mock("@/auth", () => ({ auth: mockAuth }));

import type { AppointmentStatus } from "@prisma/client";
import { prisma } from "../src/lib/prisma";
import * as appointmentsRoute from "../src/app/api/appointments/route";
import * as appointmentRoute from "../src/app/api/appointments/[id]/route";
import * as cancelRoute from "../src/app/api/appointments/[id]/cancel/route";
import * as rescheduleRoute from "../src/app/api/appointments/[id]/reschedule/route";
import * as statusRoute from "../src/app/api/appointments/[id]/status/route";
import * as availabilityRoute from "../src/app/api/availability/route";
import * as mePackagesRoute from "../src/app/api/me/packages/route";
import * as adminSummaryRoute from "../src/app/api/admin/summary/route";
import * as adminClientPackagesRoute from "../src/app/api/admin/client-packages/route";
import * as adminTeamRoute from "../src/app/api/admin/team/route";
import * as barbersRoute from "../src/app/api/barbers/route";
import { canTransition, createAppointment, rescheduleAppointment } from "../src/lib/booking/appointments";
import { activateClientPackage } from "../src/lib/booking/packages";
import { quoteServices } from "../src/lib/booking/pricing";
import { addDays, assertDateWithinBookingHorizon, DAY_MS, isWithinBookingHorizon, MAX_BOOKING_HORIZON_DAYS, utcToZoned } from "../src/lib/booking/time";
import { at, cleanupTestData, createClient, packageId, seedActors, serviceIds, TEST_EPOCH } from "./helpers/fixtures";

/**
 * "Não confie em nada do frontend": every rule below is enforced by the server alone. Requests are
 * sent straight to the route handlers (no UI), with tampered bodies, forged roles and out-of-policy dates.
 * The clock is pinned (Date only) to Saturday 2099-08-01 09:00 in São Paulo; all data lives in 2099-08.
 */
const CLOCK = new Date("2099-08-01T12:00:00Z");
const TODAY = utcToZoned(CLOCK).date; // 2099-08-01
const THU = "2099-08-06"; // no recurring promotion (Mon–Wed only) → base prices
const FRI = "2099-08-07"; // reserved for the operational-summary scenario
const SUN = "2099-08-09";
const INACTIVE_SERVICE = "[vitest] Serviço desativado";

type Ctx = { params: Promise<Record<string, string>> };
const noCtx = { params: Promise.resolve({}) } as Ctx;
const ctxOf = (params: Record<string, string>) => ({ params: Promise.resolve(params) }) as Ctx;
const req = (path: string, method = "GET", body?: unknown) =>
  new Request(`http://localhost${path}`, { method, ...(body === undefined ? {} : { body: JSON.stringify(body), headers: { "content-type": "application/json" } }) });
// The session only carries the id; the role sent here is forged on purpose and must be ignored (read live from the DB).
const as = (user: { id: string } | null) => mockAuth.mockResolvedValue(user ? { user: { id: user.id, role: "ADMIN" } } : null);
type Handler = (r: Request, c: Ctx) => Promise<Response>;
const call = async (handler: unknown, request: Request, context: Ctx = noCtx) => {
  const res = await (handler as Handler)(request, context);
  const text = await res.text();
  return { status: res.status, body: text ? JSON.parse(text) : null, text };
};

let ctx: Awaited<ReturnType<typeof seedActors>>;
let client: Awaited<ReturnType<typeof createClient>>;
let other: Awaited<ReturnType<typeof createClient>>;
let corte: string, barba: string, inactiveId: string;
const countFor = (clientId: string) => prisma.appointment.count({ where: { clientId, startAt: { gte: TEST_EPOCH } } });

beforeAll(async () => {
  vi.useFakeTimers({ toFake: ["Date"], now: CLOCK });
  await cleanupTestData();
  await prisma.service.deleteMany({ where: { name: INACTIVE_SERVICE } });
  ctx = await seedActors();
  [client, other] = await Promise.all([createClient("val-client"), createClient("val-other")]);
  [corte, barba] = await serviceIds("Corte", "Barba");
  inactiveId = (await prisma.service.create({ data: { name: INACTIVE_SERVICE, category: "Teste", durationMinutes: 30, priceCents: 1000, isActive: false } })).id;
});
beforeEach(() => mockAuth.mockReset());
afterAll(async () => {
  await cleanupTestData();
  await prisma.service.deleteMany({ where: { name: INACTIVE_SERVICE } });
  await prisma.$disconnect();
  vi.useRealTimers();
});

describe("POST /api/appointments recomputes price, duration and total on the server", () => {
  it("snapshots come from the catalogue, never from the request", async () => {
    as(client.user);
    const startAt = at(THU, "10:00");
    const res = await call(appointmentsRoute.POST, req("/api/appointments", "POST", { barberId: ctx.thiago.id, serviceIds: [corte, barba], startAt: startAt.toISOString() }));
    expect(res.status).toBe(201);
    const quote = await quoteServices(prisma, [corte, barba], startAt, CLOCK);
    const catalogue = await prisma.service.findMany({ where: { id: { in: [corte, barba] } } });
    const appt = res.body.appointment;
    expect(appt.totalPriceCents).toBe(quote.totalPriceCents);
    expect(appt.totalPriceCents).toBe(catalogue.reduce((sum, s) => sum + s.priceCents, 0)); // Thursday: no promotion
    expect(appt.totalDurationMinutes).toBe(catalogue.reduce((sum, s) => sum + s.durationMinutes, 0));
    expect(new Date(appt.endAt).getTime() - new Date(appt.startAt).getTime()).toBe(appt.totalDurationMinutes * 60_000);
    expect(appt.status).toBe("CONFIRMED");
    expect(appt.clientId).toBe(client.user.id);
    for (const line of appt.services) {
      const s = catalogue.find((c) => c.id === line.serviceId)!;
      expect(line).toMatchObject({ serviceNameSnapshot: s.name, priceCentsSnapshot: s.priceCents, durationMinutesSnapshot: s.durationMinutes });
    }
  });

  it("rejects every extra/unknown field with 400 and creates nothing", async () => {
    as(client.user);
    const base = { barberId: ctx.thiago.id, serviceIds: [corte], startAt: at(THU, "14:00").toISOString() };
    const before = await countFor(client.user.id);
    const tampered = [{ totalPriceCents: 1 }, { priceCents: 0 }, { totalDurationMinutes: 5 }, { endAt: at(THU, "14:05").toISOString() },
      { status: "COMPLETED" }, { createdBy: ctx.thiagoUser.id }, { discountCents: 3500 }, { role: "ADMIN" }];
    for (const extra of tampered) {
      const res = await call(appointmentsRoute.POST, req("/api/appointments", "POST", { ...base, ...extra }));
      expect(res.status, JSON.stringify(extra)).toBe(400);
      expect(res.body.error.code).toBe("INVALID_INPUT");
    }
    expect(await countFor(client.user.id)).toBe(before);
  });
});

describe("booking horizon: at most MAX_BOOKING_HORIZON_DAYS (90) ahead", () => {
  const beyond = addDays(TODAY, MAX_BOOKING_HORIZON_DAYS + 1);

  it("pure rule: inclusive at exactly +90 days, rejected 1 ms / 1 day later", () => {
    expect(MAX_BOOKING_HORIZON_DAYS).toBe(90);
    const limit = CLOCK.getTime() + 90 * DAY_MS;
    expect(isWithinBookingHorizon(limit, CLOCK.getTime())).toBe(true);
    expect(isWithinBookingHorizon(limit + 1, CLOCK.getTime())).toBe(false);
    expect(() => assertDateWithinBookingHorizon(addDays(TODAY, 90), CLOCK)).not.toThrow();
    expect(() => assertDateWithinBookingHorizon(beyond, CLOCK)).toThrowError(expect.objectContaining({ code: "BEYOND_BOOKING_HORIZON", status: 422 }));
  });

  it("create (API and engine, client and staff) beyond the horizon → 422 BEYOND_BOOKING_HORIZON", async () => {
    as(client.user);
    const res = await call(appointmentsRoute.POST, req("/api/appointments", "POST", { barberId: ctx.thiago.id, serviceIds: [corte], startAt: at(beyond, "10:00").toISOString() }));
    expect(res.status).toBe(422);
    expect(res.body.error.code).toBe("BEYOND_BOOKING_HORIZON");
    await expect(createAppointment(ctx.admin, { barberId: ctx.thiago.id, serviceIds: [corte], startAt: at(beyond, "10:00"), guestName: "Balcão" }, CLOCK))
      .rejects.toMatchObject({ code: "BEYOND_BOOKING_HORIZON", status: 422 });
    expect(await prisma.appointment.count({ where: { startAt: { gte: at(beyond, "00:00") } } })).toBe(0);
  });

  it("reschedule beyond the horizon → 422 and the booking stays where it was", async () => {
    as(client.user);
    const created = await call(appointmentsRoute.POST, req("/api/appointments", "POST", { barberId: ctx.gustavo.id, serviceIds: [corte], startAt: at(THU, "09:00").toISOString() }));
    const id = created.body.appointment.id;
    const moved = await call(rescheduleRoute.POST, req(`/api/appointments/${id}/reschedule`, "POST", { startAt: at(beyond, "09:00").toISOString() }), ctxOf({ id }));
    expect(moved.status).toBe(422);
    expect(moved.body.error.code).toBe("BEYOND_BOOKING_HORIZON");
    await expect(rescheduleAppointment(ctx.admin, id, { startAt: at(beyond, "09:00") }, CLOCK)).rejects.toMatchObject({ code: "BEYOND_BOOKING_HORIZON" });
    expect((await prisma.appointment.findUniqueOrThrow({ where: { id } })).startAt.toISOString()).toBe(at(THU, "09:00").toISOString());
  });

  it("GET /api/availability: +90 days answers, +91 days and later is refused (no far-future scans)", async () => {
    as(null);
    const ok = await call(availabilityRoute.GET, req(`/api/availability?date=${addDays(TODAY, 90)}&services=${corte}`));
    expect(ok.status).toBe(200);
    for (const date of [beyond, addDays(TODAY, 365), "2199-01-01"]) {
      const res = await call(availabilityRoute.GET, req(`/api/availability?date=${date}&services=${corte}`));
      expect(res.status, date).toBe(422);
      expect(res.body.error.code).toBe("BEYOND_BOOKING_HORIZON");
    }
  });
});

describe("calendar rules are enforced by the server", () => {
  const post = (body: Record<string, unknown>) => call(appointmentsRoute.POST, req("/api/appointments", "POST", body));

  it("past dates: availability is empty and booking → 422 PAST_TIME", async () => {
    as(null);
    const past = await call(availabilityRoute.GET, req(`/api/availability?date=${addDays(TODAY, -3)}&services=${corte}`));
    expect(past.status).toBe(200);
    expect(past.body.slots).toEqual([]);
    as(client.user);
    const res = await post({ barberId: ctx.thiago.id, serviceIds: [corte], startAt: at(addDays(TODAY, -3), "10:00").toISOString() });
    expect(res.status).toBe(422);
    expect(res.body.error.code).toBe("PAST_TIME");
  });

  it("Sunday is closed, outside working hours and off-grid starts are refused (409)", async () => {
    as(null);
    expect((await call(availabilityRoute.GET, req(`/api/availability?date=${SUN}&services=${corte}`))).body.slots).toEqual([]);
    as(client.user);
    for (const startAt of [at(SUN, "10:00"), at(THU, "21:00"), at(THU, "06:00"), at(THU, "11:10")]) {
      const res = await post({ barberId: ctx.thiago.id, serviceIds: [corte], startAt: startAt.toISOString() });
      expect(res.status, startAt.toISOString()).toBe(409);
      expect(res.body.error.code).toBe("SLOT_UNAVAILABLE");
    }
  });

  it("a TimeBlock makes the range unavailable", async () => {
    await prisma.timeBlock.create({ data: { barberId: ctx.thiago.id, startAt: at(THU, "15:00"), endAt: at(THU, "16:00"), reason: "vitest bloqueio" } });
    as(client.user);
    const res = await post({ barberId: ctx.thiago.id, serviceIds: [corte], startAt: at(THU, "15:30").toISOString() });
    expect(res.status).toBe(409);
    expect(res.body.error.code).toBe("SLOT_UNAVAILABLE");
  });

  it("inactive, unknown, duplicated and empty service lists are refused", async () => {
    as(client.user);
    const startAt = at(THU, "16:30").toISOString();
    for (const [serviceIdsSent, status, code] of [
      [[inactiveId], 422, "SERVICE_UNAVAILABLE"], [["servico-inexistente"], 422, "SERVICE_UNAVAILABLE"],
      [[corte, corte], 400, "INVALID_INPUT"], [[], 400, "INVALID_INPUT"],
    ] as const) {
      const res = await post({ barberId: ctx.thiago.id, serviceIds: serviceIdsSent, startAt });
      expect(res.status, JSON.stringify(serviceIdsSent)).toBe(status);
      expect(res.body.error.code).toBe(code);
    }
    as(null);
    expect((await call(availabilityRoute.GET, req(`/api/availability?date=${THU}&services=${inactiveId}`))).status).toBe(422);
  });

  it("overlap prevention: same slot and partial overlap → 409, never a second booking", async () => {
    as(client.user);
    const first = await post({ barberId: ctx.gustavo.id, serviceIds: [corte, barba], startAt: at(THU, "17:00").toISOString() });
    expect(first.status).toBe(201);
    as(other.user);
    for (const time of ["17:00", "17:30"]) {
      const res = await post({ barberId: ctx.gustavo.id, serviceIds: [corte], startAt: at(THU, time).toISOString() });
      expect(res.status, time).toBe(409);
      expect(res.body.error.code).toBe("SLOT_UNAVAILABLE");
    }
    expect(await countFor(other.user.id)).toBe(0);
  });
});

describe("status state machine", () => {
  const ALL: AppointmentStatus[] = ["CONFIRMED", "IN_PROGRESS", "COMPLETED", "NO_SHOW", "CANCELLED"];
  const ALLOWED = new Set(["CONFIRMED>IN_PROGRESS", "CONFIRMED>COMPLETED", "CONFIRMED>NO_SHOW", "CONFIRMED>CANCELLED",
    "IN_PROGRESS>COMPLETED", "IN_PROGRESS>CANCELLED"]);

  it("full 5×5 transition matrix: terminal states never move", () => {
    for (const from of ALL) for (const to of ALL) expect(canTransition(from, to), `${from}>${to}`).toBe(ALLOWED.has(`${from}>${to}`));
  });

  it("API refuses CANCELLED→COMPLETED, COMPLETED→CANCELLED, NO_SHOW→COMPLETED and COMPLETED→IN_PROGRESS (409)", async () => {
    as(ctx.thiagoUser);
    const make = async (time: string) => (await call(appointmentsRoute.POST, req("/api/appointments", "POST",
      { barberId: ctx.thiago.id, serviceIds: [corte], startAt: at(THU, time).toISOString(), guestName: "Teste Status" }))).body.appointment.id as string;
    const patch = (id: string, status: AppointmentStatus) => call(statusRoute.PATCH, req(`/api/appointments/${id}/status`, "PATCH", { status }), ctxOf({ id }));

    const cancelled = await make("08:00");
    expect((await patch(cancelled, "CANCELLED")).status).toBe(200);
    const completed = await make("08:30");
    expect((await patch(completed, "COMPLETED")).status).toBe(200);
    const noShow = await make("09:00");
    expect((await patch(noShow, "NO_SHOW")).status).toBe(200);
    for (const [id, to] of [[cancelled, "COMPLETED"], [cancelled, "CONFIRMED"], [completed, "CANCELLED"], [completed, "IN_PROGRESS"],
      [noShow, "COMPLETED"], [noShow, "CANCELLED"]] as const) {
      const res = await patch(id, to);
      expect(res.status, `${id}>${to}`).toBe(409);
      expect(res.body.error.code).toBe("INVALID_TRANSITION");
    }
    const cancelAgain = await call(cancelRoute.POST, req(`/api/appointments/${cancelled}/cancel`, "POST", {}), ctxOf({ id: cancelled }));
    expect(cancelAgain.status).toBe(409);
    expect((await prisma.appointment.findMany({ where: { id: { in: [cancelled, completed, noShow] } }, orderBy: { startAt: "asc" } })).map((a) => a.status))
      .toEqual(["CANCELLED", "COMPLETED", "NO_SHOW"]);
  });
});

describe("permissions are resolved on the server (role read live, never from the token)", () => {
  it("anonymous → 401 on every protected route", async () => {
    as(null);
    const id = "qualquer";
    const checks = await Promise.all([
      call(appointmentsRoute.GET, req("/api/appointments")),
      call(appointmentsRoute.POST, req("/api/appointments", "POST", { barberId: "any", serviceIds: [corte], startAt: at(THU, "10:00").toISOString() })),
      call(appointmentRoute.GET, req(`/api/appointments/${id}`), ctxOf({ id })),
      call(rescheduleRoute.POST, req(`/api/appointments/${id}/reschedule`, "POST", { startAt: at(THU, "10:00").toISOString() }), ctxOf({ id })),
      call(cancelRoute.POST, req(`/api/appointments/${id}/cancel`, "POST", {}), ctxOf({ id })),
      call(statusRoute.PATCH, req(`/api/appointments/${id}/status`, "PATCH", { status: "COMPLETED" }), ctxOf({ id })),
      call(mePackagesRoute.GET, req("/api/me/packages")),
      call(adminSummaryRoute.GET, req(`/api/admin/summary?date=${FRI}`)),
      call(adminTeamRoute.GET, req("/api/admin/team")),
    ]);
    expect(checks.map((c) => c.status)).toEqual(Array(checks.length).fill(401));
  });

  it("CLIENT cannot read the summary nor change the status of their own booking; BARBER cannot read the summary nor Thiago's agenda", async () => {
    as(client.user);
    const own = await call(appointmentsRoute.POST, req("/api/appointments", "POST", { barberId: ctx.thiago.id, serviceIds: [corte], startAt: at(THU, "18:00").toISOString() }));
    const id = own.body.appointment.id;
    const clientChecks = await Promise.all([
      call(adminSummaryRoute.GET, req(`/api/admin/summary?date=${FRI}`)),
      call(statusRoute.PATCH, req(`/api/appointments/${id}/status`, "PATCH", { status: "COMPLETED" }), ctxOf({ id })),
    ]);
    expect(clientChecks.map((c) => c.status)).toEqual([403, 403]);
    as(ctx.gustavoUser);
    const barberChecks = await Promise.all([
      call(adminSummaryRoute.GET, req(`/api/admin/summary?date=${FRI}`)),
      call(appointmentsRoute.GET, req(`/api/appointments?barberId=${ctx.thiago.id}`)),
      call(statusRoute.PATCH, req(`/api/appointments/${id}/status`, "PATCH", { status: "COMPLETED" }), ctxOf({ id })),
    ]);
    expect(barberChecks.map((c) => c.status)).toEqual([403, 403, 403]);
    expect((await prisma.appointment.findUniqueOrThrow({ where: { id } })).status).toBe("CONFIRMED");
  });

  it("staff can only book for a CLIENT: ADMIN/BARBER ids as clientId → 400, nothing created", async () => {
    const body = (clientId: string, time: string, barberId = ctx.thiago.id) =>
      ({ barberId, serviceIds: [corte], startAt: at(THU, time).toISOString(), clientId });
    as(ctx.thiagoUser);
    for (const [clientId, time] of [[ctx.gustavoUser.id, "12:00"], [ctx.thiagoUser.id, "12:30"]] as const) {
      const res = await call(appointmentsRoute.POST, req("/api/appointments", "POST", body(clientId, time)));
      expect(res.status, clientId).toBe(400);
      expect(res.body.error.code).toBe("INVALID_INPUT");
    }
    as(ctx.gustavoUser);
    const barberForAdmin = await call(appointmentsRoute.POST, req("/api/appointments", "POST", body(ctx.thiagoUser.id, "12:00", ctx.gustavo.id)));
    expect(barberForAdmin.status).toBe(400);
    expect(await prisma.appointment.count({ where: { clientId: { in: [ctx.thiagoUser.id, ctx.gustavoUser.id] }, startAt: { gte: TEST_EPOCH } } })).toBe(0);
    // A real CLIENT is accepted.
    as(ctx.thiagoUser);
    expect((await call(appointmentsRoute.POST, req("/api/appointments", "POST", body(other.user.id, "13:00")))).status).toBe(201);
  });

  it("ADMIN can only activate a package for a CLIENT (API and engine)", async () => {
    as(ctx.thiagoUser);
    const pkgId = await packageId("Pacote 4 Cortes");
    for (const clientId of [ctx.gustavoUser.id, ctx.thiagoUser.id]) {
      const res = await call(adminClientPackagesRoute.POST, req("/api/admin/client-packages", "POST", { clientId, packageId: pkgId }));
      expect(res.status, clientId).toBe(400);
      expect(res.body.error.code).toBe("INVALID_INPUT");
    }
    await expect(activateClientPackage(ctx.admin, { clientId: ctx.gustavoUser.id, packageId: pkgId }, CLOCK)).rejects.toMatchObject({ code: "INVALID_INPUT" });
    expect(await prisma.clientPackage.count({ where: { clientId: { in: [ctx.thiagoUser.id, ctx.gustavoUser.id] }, purchasedAt: { gte: TEST_EPOCH } } })).toBe(0);
  });

  it("team and public barber responses never carry Google tokens", async () => {
    as(ctx.thiagoUser);
    const team = await call(adminTeamRoute.GET, req("/api/admin/team"));
    expect(team.status).toBe(200);
    as(null);
    const publicBarbers = await call(barbersRoute.GET, req("/api/barbers"));
    for (const text of [team.text, publicBarbers.text]) {
      expect(text).not.toContain("googleAccessToken");
      expect(text).not.toContain("googleRefreshToken");
      expect(text).not.toContain("passwordHash");
    }
  });
});

describe("package credits + Resumo Operacional (operational summary)", () => {
  it("credit consumed and refunded atomically; summary counts only COMPLETED revenue, excluding the credit-covered line", async () => {
    const pkgId = await packageId("Pacote 4 Cortes");
    const [pkgA, pkgB] = await Promise.all([
      activateClientPackage(ctx.admin, { clientId: client.user.id, packageId: pkgId }, CLOCK),
      activateClientPackage(ctx.admin, { clientId: other.user.id, packageId: pkgId }, CLOCK),
    ]);
    const credits = async (id: string) => (await prisma.clientPackage.findUniqueOrThrow({ where: { id } })).remainingCredits;
    as(ctx.thiagoUser);
    const book = async (time: string, extra: Record<string, unknown>, services = [corte]) => {
      const res = await call(appointmentsRoute.POST, req("/api/appointments", "POST",
        { barberId: ctx.thiago.id, serviceIds: services, startAt: at(FRI, time).toISOString(), ...extra }));
      expect(res.status, time).toBe(201);
      return res.body.appointment as { id: string; totalPriceCents: number };
    };
    const setStatus = async (id: string, status: AppointmentStatus) =>
      expect((await call(statusRoute.PATCH, req(`/api/appointments/${id}/status`, "PATCH", { status }), ctxOf({ id }))).status).toBe(200);

    const covered = await book("09:00", { clientId: client.user.id, clientPackageId: pkgA.id }, [corte, barba]); // Corte paid by credit
    expect(covered.totalPriceCents).toBe((await prisma.service.findUniqueOrThrow({ where: { id: barba } })).priceCents);
    expect(await credits(pkgA.id)).toBe(3);
    const walkIn = await book("10:00", { guestName: "Rafael Souza" });
    const noShow = await book("11:00", { guestName: "Lucas Almeida" });
    const refunded = await book("14:00", { clientId: other.user.id, clientPackageId: pkgB.id });
    expect(refunded.totalPriceCents).toBe(0);
    expect(await credits(pkgB.id)).toBe(3);
    await book("15:00", { guestName: "Pedro Henrique" }); // stays CONFIRMED

    await setStatus(covered.id, "COMPLETED");
    await setStatus(walkIn.id, "IN_PROGRESS");
    await setStatus(walkIn.id, "COMPLETED");
    await setStatus(noShow.id, "NO_SHOW");
    await setStatus(refunded.id, "CANCELLED");
    expect(await credits(pkgB.id)).toBe(4); // refunded on cancel
    expect(await credits(pkgA.id)).toBe(3); // completion keeps the credit consumed
    expect((await prisma.packageUsageLog.findMany({ where: { appointmentId: refunded.id }, orderBy: { createdAt: "asc" } })).map((l) => l.delta)).toEqual([-1, 1]);

    const res = await call(adminSummaryRoute.GET, req(`/api/admin/summary?date=${FRI}`));
    expect(res.status).toBe(200);
    const rows = await prisma.appointment.findMany({ where: { startAt: { gte: at(FRI, "00:00"), lt: at(addDays(FRI, 1), "00:00") } } });
    const activePackages = await prisma.clientPackage.count({ where: { status: "ACTIVE", remainingCredits: { gt: 0 }, expiresAt: { gt: CLOCK } } });
    const walkInRow = rows.find((r) => r.id === walkIn.id)!;
    expect(res.body.summary).toEqual({
      appointments: 5, completed: 2, noShows: 1, activePackages,
      estimatedRevenueCents: covered.totalPriceCents + walkInRow.totalPriceCents, // Barba (credit covers Corte) + Corte avulso
    });
    expect(rows.length).toBe(5);
    expect(res.body.summary.estimatedRevenueCents).toBe(rows.filter((r) => r.status === "COMPLETED").reduce((s, r) => s + r.totalPriceCents, 0));
    expect(activePackages).toBeGreaterThanOrEqual(2);
    as(ctx.thiagoUser);
    expect((await call(adminSummaryRoute.GET, req("/api/admin/summary?date=2099-02-30"))).status).toBe(400);
  });
});
