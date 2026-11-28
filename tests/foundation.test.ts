import "dotenv/config";
import { afterAll, describe, expect, it, vi } from "vitest";
import { prisma } from "../src/lib/prisma";
import { verifyCredentials } from "../src/lib/credentials";
const { mockAuth } = vi.hoisted(() => ({ mockAuth: vi.fn() }));
vi.mock("@/auth", () => ({ auth: mockAuth }));
import { requireAuth, requireRole, requireBarberOrAdmin } from "../src/lib/rbac";
afterAll(async () => { await prisma.$disconnect(); });
describe("Authentication and server-side permissions", () => {
  it("accepts the seeded credentials and rejects invalid inputs/passwords", async () => {
    const user = await verifyCredentials({ email: "thiago@minimal.test", password: "Minimal@2026" });
    expect(user?.role).toBe("ADMIN");
    expect(user).not.toHaveProperty("passwordHash");
    expect(await verifyCredentials({ email: "thiago@minimal.test", password: "invalid" })).toBeNull();
    expect(await verifyCredentials({ email: "bad", password: "x" })).toBeNull();
  });
  it("requires authentication and reads live privileges rather than trusting JWT role", async () => {
    mockAuth.mockResolvedValue(null);
    await expect(requireAuth()).rejects.toMatchObject({ status: 401 });
    const barber = await prisma.user.findUniqueOrThrow({ where: { email: "gustavo@minimal.test" } });
    mockAuth.mockResolvedValue({ user: { id: barber.id, role: "ADMIN" } });
    await expect(requireRole(["ADMIN"])).rejects.toMatchObject({ status: 403 });
    expect((await requireBarberOrAdmin()).role).toBe("BARBER");
    const client = await prisma.user.findUniqueOrThrow({ where: { email: "cliente@minimal.test" } });
    mockAuth.mockResolvedValue({ user: { id: client.id, role: "ADMIN" } });
    await expect(requireBarberOrAdmin()).rejects.toMatchObject({ status: 403 });
  });
});
describe("Real PostgreSQL overlap exclusion", () => {
  it("allows exactly one of two simultaneous overlapping reservations", async () => {
    const barber = await prisma.barberProfile.findUniqueOrThrow({ where: { slug: "thiago" } });
    const client = await prisma.user.findUniqueOrThrow({ where: { email: "cliente@minimal.test" } });
    const startAt = new Date("2098-06-02T11:00:00Z");
    const data = { barberId: barber.id, clientId: client.id, createdBy: client.id,
      startAt, endAt: new Date("2098-06-02T11:30:00Z"), totalDurationMinutes: 30, totalPriceCents: 3500, notes: "foundation-concurrency-test" };
    const ids: string[] = [];
    try {
      const results = await Promise.allSettled([prisma.appointment.create({ data }), prisma.appointment.create({ data })]);
      for (const result of results) if (result.status === "fulfilled") ids.push(result.value.id);
      expect(results.filter((r) => r.status === "fulfilled")).toHaveLength(1);
      expect(results.filter((r) => r.status === "rejected")).toHaveLength(1);
      // Adjacent [start,end) slots are allowed and cancelled overlaps do not block.
      ids.push((await prisma.appointment.create({ data: { ...data, startAt: data.endAt, endAt: new Date("2098-06-02T12:00:00Z") } })).id);
      ids.push((await prisma.appointment.create({ data: { ...data, status: "CANCELLED" } })).id);
    } finally { await prisma.appointment.deleteMany({ where: { id: { in: ids } } }); }
  });
});
