import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { prisma } from "../src/lib/prisma";
import { getAvailability } from "../src/lib/booking/availability";
import { cancelAppointment, canTransition, createAppointment, rescheduleAppointment, updateAppointmentStatus } from "../src/lib/booking/appointments";
import { isOverlapViolation } from "../src/lib/booking/errors";
import { at, cleanupTestData, createClient, seedActors, serviceIds, settled } from "./helpers/fixtures";

// Within MAX_BOOKING_HORIZON_DAYS (90) of every 2099-04 slot booked below.
const NOW = new Date("2099-04-01T00:00:00Z");
let ctx: Awaited<ReturnType<typeof seedActors>>;
beforeAll(async () => { await cleanupTestData(); ctx = await seedActors(); });
afterAll(async () => { await cleanupTestData(); await prisma.$disconnect(); });

const timesFor = async (date: string, barber: string, durationMinutes = 30) =>
  (await getAvailability({ date, barber, durationMinutes, now: NOW })).slots.map((s) => s.time);

describe("anti double-booking — real concurrency on PostgreSQL", () => {
  it("two simultaneous bookings of the same slot → exactly 1 success + 1 SLOT_UNAVAILABLE", async () => {
    const [a, b] = await Promise.all([createClient("race-a"), createClient("race-b")]);
    const [corte] = await serviceIds("Corte");
    const input = { barberId: ctx.thiago.id, serviceIds: [corte], startAt: at("2099-04-06", "10:00") };
    const { ok, errors } = settled(await Promise.allSettled([createAppointment(a.actor, input, NOW), createAppointment(b.actor, input, NOW)]));
    expect(ok).toHaveLength(1);
    expect(errors).toHaveLength(1);
    expect(errors[0]).toMatchObject({ code: "SLOT_UNAVAILABLE", status: 409 });
    expect(await prisma.appointment.count({ where: { barberId: ctx.thiago.id, startAt: input.startAt, status: "CONFIRMED" } })).toBe(1);
    expect(await timesFor("2099-04-06", "thiago")).not.toContain("10:00");
  });

  it("partially overlapping blocks of different durations also race safely (60 vs 30 min)", async () => {
    const [a, b] = await Promise.all([createClient("race-c"), createClient("race-d")]);
    const [combo60, corte] = await serviceIds("Corte e Barba", "Corte");
    const results = settled(await Promise.allSettled([
      createAppointment(a.actor, { barberId: ctx.gustavo.id, serviceIds: [combo60], startAt: at("2099-04-06", "14:00") }, NOW),
      createAppointment(b.actor, { barberId: ctx.gustavo.id, serviceIds: [corte], startAt: at("2099-04-06", "14:30") }, NOW),
    ]));
    expect(results.ok).toHaveLength(1);
    expect(results.errors.map((e) => e.code)).toEqual(["SLOT_UNAVAILABLE"]);
  });

  it("'Qualquer disponível' under concurrency: 3 clients, 2 barbers → 2 successes on distinct barbers + 1 SLOT_UNAVAILABLE", async () => {
    const clients = await Promise.all([createClient("any-1"), createClient("any-2"), createClient("any-3")]);
    const [corte] = await serviceIds("Corte");
    const startAt = at("2099-04-07", "09:00");
    const { ok, errors } = settled(await Promise.allSettled(clients.map((c) =>
      createAppointment(c.actor, { barberId: "any", serviceIds: [corte], startAt }, NOW))));
    expect(ok).toHaveLength(2);
    expect(new Set(ok.map((x) => x.barberId))).toEqual(new Set([ctx.thiago.id, ctx.gustavo.id]));
    expect(errors.map((e) => e.code)).toEqual(["SLOT_UNAVAILABLE"]);
    expect(await timesFor("2099-04-07", "any")).not.toContain("09:00");
  });

  it("the exclusion constraint is the last line of defence: its raw 23P01 is recognised and mapped to SLOT_UNAVAILABLE", async () => {
    const { actor, user } = await createClient("constraint");
    const [corte] = await serviceIds("Corte");
    const startAt = at("2099-04-08", "11:00");
    const row = { barberId: ctx.thiago.id, clientId: user.id, createdBy: user.id, startAt,
      endAt: at("2099-04-08", "11:30"), totalDurationMinutes: 30, totalPriceCents: 3500 };
    await prisma.appointment.create({ data: row });
    // A write that bypasses the engine is still refused by PostgreSQL (23P01 appointment_no_overlap)...
    const raw = await prisma.appointment.create({ data: row }).then(() => null, (error: unknown) => error);
    expect(isOverlapViolation(raw)).toBe(true);
    expect(String((raw as Error).message)).toContain("23P01");
    // ...and the engine surfaces the conflict as the typed 409.
    await expect(createAppointment(actor, { barberId: ctx.thiago.id, serviceIds: [corte], startAt }, NOW)).rejects.toMatchObject({ code: "SLOT_UNAVAILABLE", status: 409 });
  });

  it("writes exact snapshots of name, price and duration for multi-service bookings", async () => {
    const { actor } = await createClient("snapshot");
    const [corte, barba, pezinho] = await serviceIds("Corte", "Barba", "Pezinho");
    const appt = await createAppointment(actor, { barberId: ctx.gustavo.id, serviceIds: [corte, barba, pezinho], startAt: at("2099-04-08", "08:00") }, NOW);
    expect(appt.totalDurationMinutes).toBe(75);
    expect(appt.totalPriceCents).toBe(6500); // Wednesday: the two main services each receive R$ 5 off
    expect(appt.endAt.toISOString()).toBe(at("2099-04-08", "09:15").toISOString());
    expect(appt.services.map((s) => [s.serviceNameSnapshot, s.priceCentsSnapshot, s.durationMinutesSnapshot]).sort())
      .toEqual([["Barba", 2000, 30], ["Corte", 3000, 30], ["Pezinho", 1500, 15]]);
    expect(appt.clientId).toBe(actor.id);
    expect(appt.createdBy).toBe(actor.id);
  });
});

describe("reschedule, cancel and status", () => {
  it("reschedules atomically: overlapping its own old range is fine, the old slot is freed", async () => {
    const { actor } = await createClient("resched");
    const [combo60] = await serviceIds("Corte e Barba");
    const appt = await createAppointment(actor, { barberId: ctx.thiago.id, serviceIds: [combo60], startAt: at("2099-04-13", "10:00") }, NOW);
    const moved = await rescheduleAppointment(actor, appt.id, { startAt: at("2099-04-13", "10:30") }, NOW);
    expect(moved.startAt.toISOString()).toBe(at("2099-04-13", "10:30").toISOString());
    expect(moved.endAt.toISOString()).toBe(at("2099-04-13", "11:30").toISOString());
    expect(await prisma.appointment.count({ where: { id: appt.id } })).toBe(1);
    const free = await timesFor("2099-04-13", "thiago");
    expect(free).toContain("10:00");
    expect(free).not.toContain("10:30");
    expect(free).not.toContain("11:00");
  });

  it("rejects rescheduling onto another booking, and two concurrent reschedules into one slot → 1 success", async () => {
    const [a, b, c] = await Promise.all([createClient("rs-a"), createClient("rs-b"), createClient("rs-c")]);
    const [corte] = await serviceIds("Corte");
    const base = { barberId: ctx.gustavo.id, serviceIds: [corte] };
    const blocker = await createAppointment(a.actor, { ...base, startAt: at("2099-04-14", "08:00") }, NOW);
    const one = await createAppointment(b.actor, { ...base, startAt: at("2099-04-14", "09:00") }, NOW);
    const two = await createAppointment(c.actor, { ...base, startAt: at("2099-04-14", "10:00") }, NOW);
    await expect(rescheduleAppointment(b.actor, one.id, { startAt: blocker.startAt }, NOW)).rejects.toMatchObject({ code: "SLOT_UNAVAILABLE" });
    const target = at("2099-04-14", "12:00");
    const { ok, errors } = settled(await Promise.allSettled([
      rescheduleAppointment(b.actor, one.id, { startAt: target }, NOW), rescheduleAppointment(c.actor, two.id, { startAt: target }, NOW)]));
    expect(ok).toHaveLength(1);
    expect(errors.map((e) => e.code)).toEqual(["SLOT_UNAVAILABLE"]);
  });

  it("reschedule to another barber via 'any' and permission checks", async () => {
    const [owner, other] = await Promise.all([createClient("rs-owner"), createClient("rs-other")]);
    const [corte] = await serviceIds("Corte");
    const appt = await createAppointment(owner.actor, { barberId: ctx.thiago.id, serviceIds: [corte], startAt: at("2099-04-15", "15:00") }, NOW);
    await expect(rescheduleAppointment(other.actor, appt.id, { startAt: at("2099-04-15", "16:00") }, NOW)).rejects.toMatchObject({ code: "FORBIDDEN", status: 403 });
    await expect(rescheduleAppointment(ctx.barber, appt.id, { startAt: at("2099-04-15", "16:00") }, NOW)).rejects.toMatchObject({ code: "FORBIDDEN" });
    const moved = await rescheduleAppointment(ctx.admin, appt.id, { startAt: at("2099-04-15", "16:00"), barberId: ctx.gustavo.id }, NOW);
    expect(moved.barberId).toBe(ctx.gustavo.id);
  });

  it("cancel frees the slot for a new booking; cancelled bookings cannot be cancelled again", async () => {
    const [a, b] = await Promise.all([createClient("cx-a"), createClient("cx-b")]);
    const [corte] = await serviceIds("Corte");
    const input = { barberId: ctx.thiago.id, serviceIds: [corte], startAt: at("2099-04-16", "09:30") };
    const appt = await createAppointment(a.actor, input, NOW);
    await expect(createAppointment(b.actor, input, NOW)).rejects.toMatchObject({ code: "SLOT_UNAVAILABLE" });
    await expect(cancelAppointment(b.actor, appt.id, {}, NOW)).rejects.toMatchObject({ code: "FORBIDDEN" });
    const { appointment } = await cancelAppointment(a.actor, appt.id, { reason: "imprevisto" }, NOW);
    expect(appointment.status).toBe("CANCELLED");
    expect(await timesFor("2099-04-16", "thiago")).toContain("09:30");
    expect((await createAppointment(b.actor, input, NOW)).status).toBe("CONFIRMED");
    await expect(cancelAppointment(a.actor, appt.id, {}, NOW)).rejects.toMatchObject({ code: "INVALID_TRANSITION" });
  });

  it("honours minCancelLeadMinutes for clients", async () => {
    const { actor } = await createClient("cx-lead");
    const [corte] = await serviceIds("Corte");
    const appt = await createAppointment(actor, { barberId: ctx.gustavo.id, serviceIds: [corte], startAt: at("2099-04-16", "17:00") }, NOW);
    await prisma.shopSettings.update({ where: { id: "default" }, data: { minCancelLeadMinutes: 120 } });
    try {
      await expect(cancelAppointment(actor, appt.id, {}, new Date(at("2099-04-16", "16:00")))).rejects.toMatchObject({ code: "CANCEL_WINDOW_CLOSED" });
      expect((await cancelAppointment(actor, appt.id, {}, new Date(at("2099-04-16", "14:00")))).appointment.status).toBe("CANCELLED");
    } finally {
      await prisma.shopSettings.update({ where: { id: "default" }, data: { minCancelLeadMinutes: 0 } });
    }
  });

  it("status flow CONFIRMED → IN_PROGRESS → COMPLETED by the agenda's barber; invalid transitions rejected", async () => {
    const { actor } = await createClient("status");
    const [corte] = await serviceIds("Corte");
    const appt = await createAppointment(actor, { barberId: ctx.gustavo.id, serviceIds: [corte], startAt: at("2099-04-17", "08:00") }, NOW);
    await expect(updateAppointmentStatus(actor, appt.id, "COMPLETED")).rejects.toMatchObject({ code: "FORBIDDEN" });
    await expect(updateAppointmentStatus(ctx.barber, (await createAppointment(actor, { barberId: ctx.thiago.id, serviceIds: [corte],
      startAt: at("2099-04-17", "08:00") }, NOW)).id, "IN_PROGRESS")).rejects.toMatchObject({ code: "FORBIDDEN" });
    expect((await updateAppointmentStatus(ctx.barber, appt.id, "IN_PROGRESS")).status).toBe("IN_PROGRESS");
    expect((await updateAppointmentStatus(ctx.barber, appt.id, "COMPLETED")).status).toBe("COMPLETED");
    await expect(updateAppointmentStatus(ctx.admin, appt.id, "CONFIRMED")).rejects.toMatchObject({ code: "INVALID_TRANSITION" });
    expect(canTransition("CONFIRMED", "NO_SHOW")).toBe(true);
    expect(canTransition("NO_SHOW", "CONFIRMED")).toBe(false);
    expect(canTransition("COMPLETED", "CANCELLED")).toBe(false);
  });

  it("staff walk-in (encaixe) on own agenda only, off-grid allowed but never overlapping", async () => {
    const [pezinho] = await serviceIds("Pezinho");
    const walkIn = await createAppointment(ctx.barber, { barberId: ctx.gustavo.id, serviceIds: [pezinho], startAt: at("2099-04-20", "08:15"),
      guestName: "Cliente de balcão", guestPhone: "35999990000" }, NOW);
    expect(walkIn).toMatchObject({ clientId: null, guestName: "Cliente de balcão", createdBy: ctx.barber.id });
    await expect(createAppointment(ctx.barber, { barberId: ctx.thiago.id, serviceIds: [pezinho], startAt: at("2099-04-20", "08:15"),
      guestName: "X" }, NOW)).rejects.toMatchObject({ code: "FORBIDDEN" });
    await expect(createAppointment(ctx.barber, { barberId: ctx.gustavo.id, serviceIds: [pezinho], startAt: at("2099-04-20", "08:20"),
      guestName: "Y" }, NOW)).rejects.toMatchObject({ code: "SLOT_UNAVAILABLE" });
    await expect(createAppointment(ctx.barber, { barberId: ctx.gustavo.id, serviceIds: [pezinho], startAt: at("2099-04-20", "09:00") }, NOW))
      .rejects.toMatchObject({ code: "INVALID_INPUT" });
  });
});
