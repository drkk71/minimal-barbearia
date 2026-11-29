import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { prisma } from "../src/lib/prisma";
import { cancelAppointment, createAppointment, rescheduleAppointment, updateAppointmentStatus } from "../src/lib/booking/appointments";
import { activateClientPackage, adjustClientPackage, listClientPackages } from "../src/lib/booking/packages";
import { applyDiscount, isPromotionActive, listCatalog, quoteServices } from "../src/lib/booking/pricing";
import { DAY_MS } from "../src/lib/booking/time";
import { promotionBody, promotionUpdateBody } from "../src/lib/booking/schemas";
import { at, cleanupTestData, createClient, packageId, seedActors, serviceIds, settled, TEST_PROMO_PREFIX } from "./helpers/fixtures";

const NOW = new Date("2099-01-01T00:00:00Z");
let ctx: Awaited<ReturnType<typeof seedActors>>;
beforeAll(async () => { await cleanupTestData(); ctx = await seedActors(); });
afterAll(async () => { await cleanupTestData(); await prisma.$disconnect(); });

const credits = async (id: string) => prisma.clientPackage.findUniqueOrThrow({ where: { id }, select: { remainingCredits: true, status: true } });

describe("promotions — FIXED_PRICE and PERCENT, only while active", () => {
  it("pure rules: discount maths and the active window", () => {
    expect(applyDiscount(3500, "FIXED_PRICE", 2500)).toBe(2500);
    expect(applyDiscount(3500, "FIXED_PRICE", 9000)).toBe(3500); // never above base
    expect(applyDiscount(2500, "PERCENT", 20)).toBe(2000);
    expect(applyDiscount(1500, "PERCENT", 33)).toBe(1005);
    expect(applyDiscount(1500, "PERCENT", 100)).toBe(0);
    const promo = { id: "p", title: "t", discountType: "PERCENT" as const, discountValue: 10, isActive: true,
      startsAt: new Date("2099-01-10T00:00:00Z"), endsAt: new Date("2099-01-20T00:00:00Z") };
    expect(isPromotionActive(promo, new Date("2099-01-10T00:00:00Z"))).toBe(true); // inclusive start
    expect(isPromotionActive(promo, new Date("2099-01-20T00:00:00Z"))).toBe(true); // inclusive end
    expect(isPromotionActive(promo, new Date("2099-01-20T00:00:01Z"))).toBe(false);
    expect(isPromotionActive(promo, new Date("2099-01-09T23:59:59Z"))).toBe(false);
    expect(isPromotionActive({ ...promo, isActive: false }, new Date("2099-01-15T00:00:00Z"))).toBe(false);
  });

  it("applies active promotions automatically and ignores expired, future and inactive ones", async () => {
    const [corte, barba, pezinho, hidratacao] = await serviceIds("Corte", "Barba", "Pezinho", "Hidratação");
    const window = { startsAt: new Date("2099-01-10T00:00:00Z"), endsAt: new Date("2099-01-31T00:00:00Z") };
    await prisma.promotion.createMany({ data: [
      { title: `${TEST_PROMO_PREFIX} Corte 25`, serviceId: corte, discountType: "FIXED_PRICE", discountValue: 2500, ...window },
      { title: `${TEST_PROMO_PREFIX} Corte 10%`, serviceId: corte, discountType: "PERCENT", discountValue: 10, ...window }, // 3150 > 2500: best wins
      { title: `${TEST_PROMO_PREFIX} Barba 20%`, serviceId: barba, discountType: "PERCENT", discountValue: 20, ...window },
      { title: `${TEST_PROMO_PREFIX} Pezinho expirada`, serviceId: pezinho, discountType: "FIXED_PRICE", discountValue: 500,
        startsAt: new Date("2098-12-01T00:00:00Z"), endsAt: new Date("2098-12-31T00:00:00Z") },
      { title: `${TEST_PROMO_PREFIX} Pezinho futura`, serviceId: pezinho, discountType: "FIXED_PRICE", discountValue: 500,
        startsAt: new Date("2099-02-01T00:00:00Z"), endsAt: new Date("2099-02-28T00:00:00Z") },
      { title: `${TEST_PROMO_PREFIX} Hidratação inativa`, serviceId: hidratacao, discountType: "PERCENT", discountValue: 50, isActive: false, ...window },
    ] });
    const during = new Date("2099-01-15T12:00:00Z");
    const quote = await quoteServices([corte, barba, pezinho, hidratacao], during);
    expect(quote.lines.map((l) => [l.name, l.basePriceCents, l.priceCents, l.promotionTitle])).toEqual([
      ["Corte", 3500, 2500, `${TEST_PROMO_PREFIX} Corte 25`],
      ["Barba", 2500, 2000, `${TEST_PROMO_PREFIX} Barba 20%`],
      ["Pezinho", 1500, 1500, null],
      ["Hidratação", 1500, 1500, null],
    ]);
    expect(quote.totalPriceCents).toBe(7500);
    expect(quote.totalDurationMinutes).toBe(90);
    expect((await quoteServices([corte, barba], new Date("2099-02-15T00:00:00Z"))).totalPriceCents).toBe(6000);
    expect((await listCatalog(during)).find((s) => s.name === "Corte")?.priceCents).toBe(2500);
    expect((await listCatalog(at("2026-11-26", "10:00"))).find((s) => s.name === "Corte")?.priceCents).toBe(3500); // Thursday: no recurring offer

    // The booking snapshot freezes the price charged at booking time.
    const { actor } = await createClient("promo");
    const appt = await createAppointment(actor, { barberId: ctx.thiago.id, serviceIds: [corte, barba], startAt: at("2099-01-20", "10:00") }, during);
    expect(appt.totalPriceCents).toBe(4500);
    expect(appt.services.find((s) => s.serviceNameSnapshot === "Corte")?.priceCentsSnapshot).toBe(2500);
  });

  it("rejects inactive, unknown and duplicated services", async () => {
    const [corte] = await serviceIds("Corte");
    await expect(quoteServices([corte, corte])).rejects.toMatchObject({ code: "INVALID_INPUT" });
    await expect(quoteServices(["nope"])).rejects.toMatchObject({ code: "SERVICE_UNAVAILABLE" });
    await expect(quoteServices([])).rejects.toMatchObject({ code: "INVALID_INPUT" });
  });
});

describe("packages — activation, atomic consumption, refund, expiry and audit log", () => {
  it("ADMIN activates in person: credits, 30-day validity and +4 log; non-admins cannot", async () => {
    const { user, actor } = await createClient("pkg-activate");
    const now = new Date();
    const pkg = await activateClientPackage(ctx.admin, { clientId: user.id, packageId: await packageId("Pacote 4 Cortes"), notes: "balcão" }, now);
    expect(pkg).toMatchObject({ remainingCredits: 4, totalCredits: 4, status: "ACTIVE", activatedByAdminId: ctx.admin.id });
    expect(pkg.expiresAt.getTime() - pkg.purchasedAt.getTime()).toBe(30 * DAY_MS);
    expect(pkg.usageLogs.map((l) => l.delta)).toEqual([4]);
    await expect(activateClientPackage(ctx.barber, { clientId: user.id, packageId: pkg.packageId })).rejects.toMatchObject({ code: "FORBIDDEN" });
    await expect(activateClientPackage(actor, { clientId: user.id, packageId: pkg.packageId })).rejects.toMatchObject({ code: "FORBIDDEN" });
  });

  it("consumes 4 → 3 → 2 → 1 → 0, becomes EXHAUSTED and blocks a 5th use without leaving a booking behind", async () => {
    const { user, actor } = await createClient("pkg-consume");
    const pkg = await activateClientPackage(ctx.admin, { clientId: user.id, packageId: await packageId("Pacote 4 Cortes") }, NOW);
    const [corte] = await serviceIds("Corte");
    const seen: number[] = [];
    for (const [i, time] of ["08:00", "09:00", "10:00", "11:00"].entries()) {
      const appt = await createAppointment(actor, { barberId: ctx.gustavo.id, serviceIds: [corte], startAt: at("2099-01-08", time), clientPackageId: pkg.id }, NOW);
      expect(appt.totalPriceCents).toBe(0);
      expect(appt.clientPackageId).toBe(pkg.id);
      seen.push((await credits(pkg.id)).remainingCredits);
      expect((await credits(pkg.id)).status).toBe(i === 3 ? "EXHAUSTED" : "ACTIVE");
    }
    expect(seen).toEqual([3, 2, 1, 0]);
    const before = await prisma.appointment.count({ where: { clientId: user.id } });
    await expect(createAppointment(actor, { barberId: ctx.gustavo.id, serviceIds: [corte], startAt: at("2099-01-08", "12:00"), clientPackageId: pkg.id }, NOW))
      .rejects.toMatchObject({ code: "PACKAGE_EXHAUSTED" });
    expect(await prisma.appointment.count({ where: { clientId: user.id } })).toBe(before); // transaction rolled back
    const logs = await prisma.packageUsageLog.findMany({ where: { clientPackageId: pkg.id }, orderBy: { createdAt: "asc" } });
    expect(logs.map((l) => l.delta)).toEqual([4, -1, -1, -1, -1]);
    expect(logs.slice(1).every((l) => l.appointmentId)).toBe(true);
  });

  it("serializes concurrent use of the last credit (FOR UPDATE): 1 success + 1 PACKAGE_EXHAUSTED", async () => {
    const { user, actor } = await createClient("pkg-race");
    const pkg = await activateClientPackage(ctx.admin, { clientId: user.id, packageId: await packageId("Pacote 4 Barbas") }, NOW);
    await adjustClientPackage(ctx.admin, { clientPackageId: pkg.id, delta: -3, reason: "teste: deixar 1 crédito" }, NOW);
    const [barba] = await serviceIds("Barba");
    const { ok, errors } = settled(await Promise.allSettled([
      createAppointment(actor, { barberId: ctx.thiago.id, serviceIds: [barba], startAt: at("2099-01-05", "08:00"), clientPackageId: pkg.id }, NOW),
      createAppointment(actor, { barberId: ctx.gustavo.id, serviceIds: [barba], startAt: at("2099-01-05", "08:00"), clientPackageId: pkg.id }, NOW),
    ]));
    expect(ok).toHaveLength(1);
    expect(errors.map((e) => e.code)).toEqual(["PACKAGE_EXHAUSTED"]);
    expect(await credits(pkg.id)).toEqual({ remainingCredits: 0, status: "EXHAUSTED" });
  });

  it("cancellation refunds the credit (+1), reactivates an exhausted package and is idempotent; NO_SHOW does not refund", async () => {
    const { user, actor } = await createClient("pkg-refund");
    const pkg = await activateClientPackage(ctx.admin, { clientId: user.id, packageId: await packageId("Pacote 4 Cortes e Barba") }, NOW);
    await adjustClientPackage(ctx.admin, { clientPackageId: pkg.id, delta: -2, reason: "teste" }, NOW);
    const [combo] = await serviceIds("Corte e Barba");
    const book = (time: string) => createAppointment(actor, { barberId: ctx.thiago.id, serviceIds: [combo], startAt: at("2099-01-06", time), clientPackageId: pkg.id }, NOW);
    const a = await book("08:00");
    const b = await book("09:00");
    expect(await credits(pkg.id)).toEqual({ remainingCredits: 0, status: "EXHAUSTED" });
    const res = await cancelAppointment(actor, a.id, {}, NOW);
    expect(res.creditRefunded).toBe(true);
    expect(await credits(pkg.id)).toEqual({ remainingCredits: 1, status: "ACTIVE" });
    const logsForA = await prisma.packageUsageLog.findMany({ where: { appointmentId: a.id }, orderBy: { createdAt: "asc" } });
    expect(logsForA.map((l) => l.delta)).toEqual([-1, 1]);
    expect((await updateAppointmentStatus(ctx.admin, b.id, "NO_SHOW")).status).toBe("NO_SHOW");
    expect(await credits(pkg.id)).toEqual({ remainingCredits: 1, status: "ACTIVE" });
    // Refunded slot is bookable again and consumes again.
    await book("08:00");
    expect(await credits(pkg.id)).toEqual({ remainingCredits: 0, status: "EXHAUSTED" });
  });

  it("blocks expired packages (EXPIRED), other clients' packages and incompatible services", async () => {
    const [owner, other] = await Promise.all([createClient("pkg-owner"), createClient("pkg-other")]);
    // Activated 60 days before NOW with 30-day validity → expired at NOW (the booking stays inside the 90-day horizon).
    const past = new Date(NOW.getTime() - 60 * DAY_MS);
    const expired = await activateClientPackage(ctx.admin, { clientId: owner.user.id, packageId: await packageId("Pacote 4 Cortes") }, past);
    const [corte, barba] = await serviceIds("Corte", "Barba");
    await expect(createAppointment(owner.actor, { barberId: ctx.thiago.id, serviceIds: [corte], startAt: at("2099-01-07", "08:00"), clientPackageId: expired.id }, NOW))
      .rejects.toMatchObject({ code: "PACKAGE_EXPIRED" });
    expect((await listClientPackages(owner.user.id, NOW)).find((p) => p.id === expired.id)?.status).toBe("EXPIRED");

    const barbas = await activateClientPackage(ctx.admin, { clientId: owner.user.id, packageId: await packageId("Pacote 4 Barbas") }, NOW);
    await expect(createAppointment(other.actor, { barberId: ctx.thiago.id, serviceIds: [barba], startAt: at("2099-01-07", "09:00"), clientPackageId: barbas.id }, NOW))
      .rejects.toMatchObject({ code: "PACKAGE_NOT_OWNED", status: 403 });
    await expect(createAppointment(owner.actor, { barberId: ctx.thiago.id, serviceIds: [corte], startAt: at("2099-01-07", "09:00"), clientPackageId: barbas.id }, NOW))
      .rejects.toMatchObject({ code: "PACKAGE_INCOMPATIBLE" });
    await expect(createAppointment(owner.actor, { barberId: ctx.thiago.id, serviceIds: [barba], startAt: at("2099-02-10", "09:00"), clientPackageId: barbas.id }, NOW))
      .rejects.toMatchObject({ code: "PACKAGE_EXPIRED" }); // validity ends (2099-01-31) before the chosen start
    // Package covers its own line; extra services are charged normally.
    const mixed = await createAppointment(owner.actor, { barberId: ctx.thiago.id, serviceIds: [corte, barba], startAt: at("2099-01-07", "10:00"), clientPackageId: barbas.id }, NOW);
    expect(mixed.totalPriceCents).toBe(3000); // Wednesday: the additional Corte receives its recurring discount
    expect((await credits(barbas.id)).remainingCredits).toBe(3);
  });

  it("rescheduling a package-paid appointment past the package validity fails with PACKAGE_EXPIRED and leaves it intact", async () => {
    const { user, actor } = await createClient("pkg-resched");
    const pkg = await activateClientPackage(ctx.admin, { clientId: user.id, packageId: await packageId("Pacote 4 Barbas") }, NOW); // expires 2099-01-31
    const [barba] = await serviceIds("Barba");
    const booked = await createAppointment(actor, { barberId: ctx.thiago.id, serviceIds: [barba], startAt: at("2099-01-08", "11:00"), clientPackageId: pkg.id }, NOW);
    expect(booked.clientPackageId).toBe(pkg.id);
    await expect(rescheduleAppointment(actor, booked.id, { startAt: at("2099-02-10", "11:00") }, NOW))
      .rejects.toMatchObject({ code: "PACKAGE_EXPIRED", status: 422 });
    const after = await prisma.appointment.findUniqueOrThrow({ where: { id: booked.id } });
    expect(after.startAt.toISOString()).toBe(booked.startAt.toISOString());
    expect(after.endAt.toISOString()).toBe(booked.endAt.toISOString());
    expect(after.barberId).toBe(ctx.thiago.id);
    expect(after.status).toBe("CONFIRMED");
    expect(await credits(pkg.id)).toEqual({ remainingCredits: 3, status: "ACTIVE" });
    // Inside the validity the same reschedule succeeds.
    const moved = await rescheduleAppointment(actor, booked.id, { startAt: at("2099-01-20", "11:00") }, NOW);
    expect(moved.startAt.toISOString()).toBe(at("2099-01-20", "11:00").toISOString());
  });

  it("ADMIN manual adjustment is audited and bounded to [0, totalCredits]", async () => {
    const { user, actor } = await createClient("pkg-adjust");
    const pkg = await activateClientPackage(ctx.admin, { clientId: user.id, packageId: await packageId("Pacote 4 Cortes") });
    await expect(adjustClientPackage(ctx.admin, { clientPackageId: pkg.id, delta: 1, reason: "acima" })).rejects.toMatchObject({ code: "PACKAGE_BALANCE_OUT_OF_RANGE" });
    await expect(adjustClientPackage(ctx.admin, { clientPackageId: pkg.id, delta: -5, reason: "abaixo" })).rejects.toMatchObject({ code: "PACKAGE_BALANCE_OUT_OF_RANGE" });
    await expect(adjustClientPackage(ctx.barber, { clientPackageId: pkg.id, delta: -1, reason: "x" })).rejects.toMatchObject({ code: "FORBIDDEN" });
    await expect(adjustClientPackage(actor, { clientPackageId: pkg.id, delta: -1, reason: "x" })).rejects.toMatchObject({ code: "FORBIDDEN" });
    expect((await adjustClientPackage(ctx.admin, { clientPackageId: pkg.id, delta: -4, reason: "abatido no balcão" }))).toMatchObject({ remainingCredits: 0, status: "EXHAUSTED" });
    expect((await adjustClientPackage(ctx.admin, { clientPackageId: pkg.id, delta: 2, reason: "estorno manual" }))).toMatchObject({ remainingCredits: 2, status: "ACTIVE" });
    const logs = await prisma.packageUsageLog.findMany({ where: { clientPackageId: pkg.id }, orderBy: { createdAt: "asc" } });
    expect(logs.map((l) => [l.delta, l.reason, l.actorUserId])).toEqual([
      [4, "Ativação presencial do pacote", ctx.admin.id], [-4, "abatido no balcão", ctx.admin.id], [2, "estorno manual", ctx.admin.id]]);
  });
});


describe("official recurring promotion — appointment day in São Paulo", () => {
  it("validates weekday input and keeps omitted PATCH days unchanged", () => {
    const body = { title: "Oferta", serviceId: "s", discountType: "FIXED_PRICE", discountValue: 3000,
      startsAt: "2025-01-01T00:00:00Z", endsAt: "2099-12-31T23:59:59Z" };
    expect(promotionBody.parse(body).daysOfWeek).toEqual([]);
    expect(promotionBody.parse({ ...body, daysOfWeek: [1, 2, 3] }).daysOfWeek).toEqual([1, 2, 3]);
    for (const daysOfWeek of [[-1], [7], [1.5], ["1"]]) expect(promotionBody.safeParse({ ...body, daysOfWeek }).success).toBe(false);
    expect(promotionUpdateBody.parse({ title: "Atualizada" })).not.toHaveProperty("daysOfWeek");
    expect(promotionUpdateBody.parse({ daysOfWeek: [] })).toEqual({ daysOfWeek: [] });
  });
  it("publishes all five recurring offer summaries and leaves the other thirteen services untouched", async () => {
    const catalog = await listCatalog(at("2099-03-05", "08:00"));
    const eligible = catalog.filter(service => service.promotions.some(p => p.daysOfWeek.length));
    expect(eligible).toHaveLength(5);
    for (const service of eligible) expect(service.promotions.find(p => p.daysOfWeek.length)).toMatchObject({
      daysOfWeek: [1, 2, 3], promoPriceCents: service.basePriceCents - 500,
    });
    expect(catalog.filter(service => !service.promotions.length)).toHaveLength(13);
  });
  const names = ["Corte", "Corte e Barba", "Corte, Barba e Sobrancelha", "Corte e Sobrancelha", "Barba", "Pezinho"];
  for (const [day, date] of ["2099-03-02", "2099-03-03", "2099-03-04", "2099-03-05", "2099-03-06", "2099-03-07"].entries()) {
    it(`quotes and persists every service on weekday ${day + 1}`, async () => {
      const ids = await serviceIds(...names);
      const expected = day < 3 ? [3000, 5000, 5500, 3800, 2000, 1500] : [3500, 5500, 6000, 4300, 2500, 1500];
      const startAt = at(date, "08:00");
      const quote = await quoteServices(prisma, ids, startAt, NOW);
      expect(quote.lines.map(l => l.priceCents)).toEqual(expected);
      const { actor } = await createClient(`recurring-${day}`);
      for (const [i, serviceId] of ids.entries()) {
        const appointment = await createAppointment(actor, { barberId: ctx.gustavo.id, serviceIds: [serviceId], startAt: at(date, `${String(8 + i).padStart(2, "0")}:00`) }, NOW);
        expect(appointment.totalPriceCents).toBe(expected[i]);
        expect(appointment.services[0].priceCentsSnapshot).toBe(expected[i]);
      }
    });
  }
  it("uses São Paulo weekday at UTC midnight and preserves unrestricted immediate windows", async () => {
    const p = { id: "recurring", title: "t", discountType: "FIXED_PRICE" as const, discountValue: 3000,
      daysOfWeek: [1, 2, 3], isActive: true, startsAt: new Date("2025-01-01Z"), endsAt: new Date("2099-12-31Z") };
    expect(isPromotionActive(p, new Date("2099-03-05T02:59:59Z"))).toBe(true);
    expect(isPromotionActive(p, new Date("2099-03-05T03:00:00Z"))).toBe(false);
    expect(isPromotionActive({ ...p, daysOfWeek: [] }, new Date("2099-03-05T03:00:00Z"))).toBe(true);
    expect(isPromotionActive(p, new Date("2100-01-01Z"))).toBe(false);
    const [corte] = await serviceIds("Corte");
    await prisma.promotion.create({ data: { title: `${TEST_PROMO_PREFIX} immediate separate clock`, serviceId: corte,
      discountType: "FIXED_PRICE", discountValue: 1000, startsAt: NOW, endsAt: new Date("2099-01-02Z") } });
    expect((await quoteServices(prisma, [corte], at("2099-03-05", "08:00"), NOW)).totalPriceCents).toBe(1000);
  });
});
