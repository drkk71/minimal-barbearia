import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { prisma } from "../src/lib/prisma";
import { computeSlots, freeIntervals, getAvailability, mergeIntervals, subtractIntervals, type DayInputs } from "../src/lib/booking/availability";
import { createAppointment } from "../src/lib/booking/appointments";
import { addExtraAvailability, addTimeBlock } from "../src/lib/booking/schedule";
import { assertBookableStart, assertCancellable, dayOfWeek, localDayRange, utcToZoned, zonedToUtc } from "../src/lib/booking/time";
import { at, cleanupTestData, createClient, seedActors, serviceIds } from "./helpers/fixtures";

const TZ = "America/Sao_Paulo";
const times = (slots: number[]) => slots.map((t) => utcToZoned(t, TZ).time);
const NOW = new Date("2099-01-01T00:00:00Z");

function day(date: string, partial: Partial<DayInputs> = {}): DayInputs {
  return { date, timeZone: TZ, workingHours: { startTime: "08:00", endTime: "20:00", breakStart: null, breakEnd: null, isDayOff: false },
    extras: [], blocks: [], appointments: [], ...partial };
}
const slotTimes = (d: DayInputs, durationMinutes: number, intervalMinutes = 30, now = NOW, leadMinutes = 0) =>
  times(computeSlots(d, { durationMinutes, intervalMinutes, now, leadMinutes }));

describe("time.ts — America/Sao_Paulo, deterministic and machine-TZ independent", () => {
  it("converts local wall-clock to UTC and back, regardless of process.env.TZ", () => {
    const original = process.env.TZ;
    for (const tz of ["UTC", "Asia/Tokyo", "America/Los_Angeles"]) {
      process.env.TZ = tz;
      expect(zonedToUtc("2099-03-02", "08:00", TZ).toISOString()).toBe("2099-03-02T11:00:00.000Z");
      expect(zonedToUtc("2099-03-02", "24:00", TZ).toISOString()).toBe("2099-03-03T03:00:00.000Z");
      expect(utcToZoned(new Date("2099-03-02T02:30:00Z"), TZ)).toEqual({ date: "2099-03-01", time: "23:30", dayOfWeek: 0 });
    }
    process.env.TZ = original;
    // Historical DST (UTC-2 in Dec/2018) is honoured through the IANA database.
    expect(zonedToUtc("2018-12-01", "08:00", TZ).toISOString()).toBe("2018-12-01T10:00:00.000Z");
    expect(dayOfWeek("2099-03-01")).toBe(0);
    const range = localDayRange("2099-03-02", TZ);
    expect(range.end.getTime() - range.start.getTime()).toBe(86_400_000);
  });

  it("blocks the past absolutely and enforces booking/cancel lead time", () => {
    const now = new Date("2099-03-02T12:00:00Z");
    expect(() => assertBookableStart(new Date("2099-03-02T11:59:00Z"), now, 0)).toThrowError(expect.objectContaining({ code: "PAST_TIME" }));
    expect(() => assertBookableStart(now, now, 0)).toThrowError(expect.objectContaining({ code: "PAST_TIME" }));
    expect(() => assertBookableStart(new Date("2099-03-02T12:30:00Z"), now, 60)).toThrowError(expect.objectContaining({ code: "BOOKING_TOO_SOON" }));
    expect(() => assertBookableStart(new Date("2099-03-02T13:00:00Z"), now, 60)).not.toThrow();
    expect(() => assertCancellable(new Date("2099-03-02T12:30:00Z"), now, 60)).toThrowError(expect.objectContaining({ code: "CANCEL_WINDOW_CLOSED" }));
    expect(() => assertCancellable(new Date("2099-03-02T12:30:00Z"), now, 0)).not.toThrow();
  });
});

describe("availability formula — (WorkingHours ∪ Extra) − (Lunch ∪ TimeBlock ∪ Appointments)", () => {
  it("interval algebra merges adjacent windows and subtracts busy ranges", () => {
    expect(mergeIntervals([{ start: 0, end: 10 }, { start: 10, end: 20 }, { start: 30, end: 40 }])).toEqual([{ start: 0, end: 20 }, { start: 30, end: 40 }]);
    expect(subtractIntervals([{ start: 0, end: 100 }], [{ start: 10, end: 20 }, { start: 15, end: 30 }, { start: 90, end: 120 }]))
      .toEqual([{ start: 0, end: 10 }, { start: 30, end: 90 }]);
  });

  it("fits exact blocks of 15/30/45/60/75 min against a busy boundary", () => {
    // Free window 08:00–10:00 (block from 10:00), appointment 09:00–09:30 in the middle.
    const d = day("2099-03-02", { blocks: [{ startAt: at("2099-03-02", "10:00"), endAt: at("2099-03-02", "20:00") }],
      appointments: [{ startAt: at("2099-03-02", "09:00"), endAt: at("2099-03-02", "09:30") }] });
    expect(slotTimes(d, 15)).toEqual(["08:00", "08:30", "09:30"]);
    expect(slotTimes(d, 30)).toEqual(["08:00", "08:30", "09:30"]);
    expect(slotTimes(d, 45)).toEqual(["08:00"]);
    expect(slotTimes(d, 60)).toEqual(["08:00"]);
    expect(slotTimes(d, 75)).toEqual([]);
    const open = day("2099-03-02", { blocks: [{ startAt: at("2099-03-02", "10:00"), endAt: at("2099-03-02", "20:00") }] });
    expect(slotTimes(open, 45)).toEqual(["08:00", "08:30", "09:00"]);
    expect(slotTimes(open, 75)).toEqual(["08:00", "08:30"]);
  });

  it("respects closing time (Saturday 18:00) and the configurable grid", () => {
    const sat = day("2099-03-07", { workingHours: { startTime: "08:00", endTime: "18:00", breakStart: null, breakEnd: null, isDayOff: false } });
    expect(slotTimes(sat, 75).at(-1)).toBe("16:30");
    expect(slotTimes(sat, 60).at(-1)).toBe("17:00");
    expect(slotTimes(sat, 15).at(-1)).toBe("17:30");
    expect(slotTimes(sat, 30, 15).slice(0, 3)).toEqual(["08:00", "08:15", "08:30"]);
    expect(slotTimes(sat, 30, 15).at(-1)).toBe("17:30");
  });

  it("subtracts lunch only when both breakStart and breakEnd are set", () => {
    const lunch = day("2099-03-02", { workingHours: { startTime: "08:00", endTime: "14:00", breakStart: "12:00", breakEnd: "13:00", isDayOff: false } });
    expect(slotTimes(lunch, 60)).toEqual(["08:00", "08:30", "09:00", "09:30", "10:00", "10:30", "11:00", "13:00"]);
    const halfBreak = day("2099-03-02", { workingHours: { startTime: "08:00", endTime: "14:00", breakStart: "12:00", breakEnd: null, isDayOff: false } });
    expect(slotTimes(halfBreak, 60)).toContain("12:00");
  });

  it("extra availability never reopens lunch (Lunch is subtracted after the union)", () => {
    const d = day("2099-03-02", { workingHours: { startTime: "08:00", endTime: "14:00", breakStart: "12:00", breakEnd: "13:00", isDayOff: false },
      extras: [{ startTime: "12:00", endTime: "13:00" }] });
    const slots = slotTimes(d, 30);
    expect(slots).not.toContain("12:00");
    expect(slots).not.toContain("12:30");
    expect(slots).toEqual(["08:00", "08:30", "09:00", "09:30", "10:00", "10:30", "11:00", "11:30", "13:00", "13:30"]);
    expect(freeIntervals(d)).toEqual([
      { start: at("2099-03-02", "08:00").getTime(), end: at("2099-03-02", "12:00").getTime() },
      { start: at("2099-03-02", "13:00").getTime(), end: at("2099-03-02", "14:00").getTime() },
    ]);
  });

  it("unions extra availability: on a day off and as a continuous extension of the shift", () => {
    const sunday = day("2099-03-01", { workingHours: { startTime: "08:00", endTime: "20:00", breakStart: null, breakEnd: null, isDayOff: true } });
    expect(slotTimes(sunday, 30)).toEqual([]);
    expect(slotTimes({ ...sunday, extras: [{ startTime: "09:00", endTime: "11:00" }] }, 30)).toEqual(["09:00", "09:30", "10:00", "10:30"]);
    const sat = day("2099-03-07", { workingHours: { startTime: "08:00", endTime: "18:00", breakStart: null, breakEnd: null, isDayOff: false },
      extras: [{ startTime: "18:00", endTime: "20:00" }] });
    expect(slotTimes(sat, 75)).toContain("17:30"); // 17:30–18:45 crosses into the extension
    expect(freeIntervals(sat)).toHaveLength(1);
  });

  it("filters starts in the past and inside the lead time", () => {
    const d = day("2099-03-02");
    expect(slotTimes(d, 30, 30, at("2099-03-02", "10:10"))[0]).toBe("10:30");
    expect(slotTimes(d, 30, 30, at("2099-03-02", "10:10"), 60)[0]).toBe("11:30");
  });
});

describe("availability against the real PostgreSQL seed", () => {
  let ctx: Awaited<ReturnType<typeof seedActors>>;
  beforeAll(async () => { await cleanupTestData(); ctx = await seedActors(); });
  afterAll(async () => { await cleanupTestData(); await prisma.$disconnect(); });

  it("seeded schedule: Monday 08–20, Saturday 08–18, Sunday closed", async () => {
    const mon = await getAvailability({ date: "2099-03-02", barber: "thiago", durationMinutes: 30, now: NOW });
    expect(mon.slots[0].time).toBe("08:00");
    expect(mon.slots.at(-1)!.time).toBe("19:30");
    expect(mon.slots).toHaveLength(24);
    const sat = await getAvailability({ date: "2099-03-07", barber: "gustavo", durationMinutes: 75, now: NOW });
    expect(sat.slots.at(-1)!.time).toBe("16:30");
    expect((await getAvailability({ date: "2099-03-01", barber: "any", durationMinutes: 30, now: NOW })).slots).toEqual([]);
  });

  it("extra availability on Sunday opens bookable slots; a TimeBlock removes them", async () => {
    await addExtraAvailability(ctx.barber, ctx.gustavo.id, { date: "2099-03-08", startTime: "09:00", endTime: "12:00", reason: "Domingo extra" });
    const sunday = await getAvailability({ date: "2099-03-08", barber: "any", durationMinutes: 30, now: NOW });
    expect(sunday.slots.map((s) => s.time)).toEqual(["09:00", "09:30", "10:00", "10:30", "11:00", "11:30"]);
    expect(sunday.slots.every((s) => s.barberIds.length === 1 && s.barberIds[0] === ctx.gustavo.id)).toBe(true);

    const { actor } = await createClient("sunday");
    const [corte] = await serviceIds("Corte");
    const booked = await createAppointment(actor, { barberId: "any", serviceIds: [corte], startAt: at("2099-03-08", "10:00") }, NOW);
    expect(booked.barberId).toBe(ctx.gustavo.id);

    await addTimeBlock(ctx.barber, ctx.gustavo.id, { startAt: at("2099-03-08", "11:00"), endAt: at("2099-03-08", "12:00"), reason: "Trava" });
    const after = await getAvailability({ date: "2099-03-08", barber: "gustavo", durationMinutes: 30, now: NOW });
    expect(after.slots.map((s) => s.time)).toEqual(["09:00", "09:30", "10:30"]);
    await expect(createAppointment(actor, { barberId: ctx.gustavo.id, serviceIds: [corte], startAt: at("2099-03-08", "11:00") }, NOW))
      .rejects.toMatchObject({ code: "SLOT_UNAVAILABLE", status: 409 });

    await addTimeBlock(ctx.barber, ctx.gustavo.id, { date: "2099-03-09", reason: "Dia inteiro" });
    expect((await getAvailability({ date: "2099-03-09", barber: "gustavo", durationMinutes: 15, now: NOW })).slots).toEqual([]);
    expect((await getAvailability({ date: "2099-03-09", barber: "thiago", durationMinutes: 15, now: NOW })).slots.length).toBeGreaterThan(0);
  });

  it("'any' returns the union of both barbers and drops a slot only when nobody is free", async () => {
    const { actor } = await createClient("union");
    const [corte] = await serviceIds("Corte");
    await addTimeBlock(ctx.admin, ctx.thiago.id, { startAt: at("2099-03-10", "08:00"), endAt: at("2099-03-10", "09:00") });
    let any = await getAvailability({ date: "2099-03-10", barber: "any", durationMinutes: 30, now: NOW });
    expect(any.slots.find((s) => s.time === "08:00")!.barberIds).toEqual([ctx.gustavo.id]);
    expect(any.slots.find((s) => s.time === "09:00")!.barberIds.sort()).toEqual([ctx.thiago.id, ctx.gustavo.id].sort());
    await createAppointment(actor, { barberId: ctx.gustavo.id, serviceIds: [corte], startAt: at("2099-03-10", "08:00") }, NOW);
    any = await getAvailability({ date: "2099-03-10", barber: "any", durationMinutes: 30, now: NOW });
    expect(any.slots.find((s) => s.time === "08:00")).toBeUndefined();
    expect(any.slots[0].time).toBe("08:30");
  });

  it("server rejects off-grid, closed-hours, past and cross-boundary starts for clients", async () => {
    const { actor } = await createClient("grid");
    const [corte, combo75] = await serviceIds("Corte", "Corte, Barboterapia e Sobrancelha");
    await expect(createAppointment(actor, { barberId: ctx.thiago.id, serviceIds: [corte], startAt: at("2099-03-11", "08:10") }, NOW))
      .rejects.toMatchObject({ code: "SLOT_UNAVAILABLE" });
    await expect(createAppointment(actor, { barberId: ctx.thiago.id, serviceIds: [corte], startAt: at("2099-03-11", "07:30") }, NOW))
      .rejects.toMatchObject({ code: "SLOT_UNAVAILABLE" });
    await expect(createAppointment(actor, { barberId: ctx.thiago.id, serviceIds: [combo75], startAt: at("2099-03-11", "19:00") }, NOW))
      .rejects.toMatchObject({ code: "SLOT_UNAVAILABLE" });
    await expect(createAppointment(actor, { barberId: ctx.thiago.id, serviceIds: [corte], startAt: new Date("2000-01-01T12:00:00Z") }))
      .rejects.toMatchObject({ code: "PAST_TIME", status: 422 });
    const ok = await createAppointment(actor, { barberId: ctx.thiago.id, serviceIds: [combo75], startAt: at("2099-03-11", "18:30") }, NOW);
    expect(ok.endAt.toISOString()).toBe(at("2099-03-11", "19:45").toISOString());
  });
});
