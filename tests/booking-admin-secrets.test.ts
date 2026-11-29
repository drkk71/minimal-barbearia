import { beforeEach, describe, expect, it, vi } from "vitest";

const db = vi.hoisted(() => ({
  $transaction: vi.fn(),
  user: { create: vi.fn() },
  barberProfile: { findMany: vi.fn(), count: vi.fn(), create: vi.fn(), update: vi.fn() },
}));
vi.mock("@/lib/prisma", () => ({ prisma: db }));
vi.mock("bcryptjs", () => ({ hash: vi.fn().mockResolvedValue("password-hash") }));
import { createBarber, listTeam, updateBarberProfile } from "@/lib/booking/admin";

const admin = { id: "admin", role: "ADMIN" as const };
const profile = {
  id: "barber", displayName: "Barber", googleCalendarConnected: true,
  googleCalendarEmail: "barber@example.test", googleCalendarId: "primary", googleCalendarSyncError: null,
  googleAccessToken: "encrypted-access", googleRefreshToken: "encrypted-refresh",
  user: { id: "user", name: "Barber" }, workingHours: [],
};

beforeEach(() => {
  vi.clearAllMocks();
  db.barberProfile.findMany.mockResolvedValue([profile]);
  db.barberProfile.count.mockResolvedValue(0);
  db.barberProfile.create.mockResolvedValue(profile);
  db.barberProfile.update.mockResolvedValue(profile);
  db.user.create.mockResolvedValue({ id: "user" });
  db.$transaction.mockImplementation((run: (tx: typeof db) => unknown) => run(db));
});

describe("admin team responses never expose Google tokens", () => {
  const calls = {
    listTeam: async () => (await listTeam(admin))[0],
    createBarber: () => createBarber(admin, { name: "Barber", email: "barber@example.test", password: "test-password", displayName: "Barber", slug: "barber" }),
    updateBarberProfile: () => updateBarberProfile(admin, "barber", { displayName: "Barber" }),
  };
  for (const [name, call] of Object.entries(calls)) {
    it(`${name} omits both token properties and preserves connection metadata`, async () => {
      const result = await call();
      expect(result).not.toHaveProperty("googleAccessToken");
      expect(result).not.toHaveProperty("googleRefreshToken");
      expect(result).toMatchObject({ id: "barber", googleCalendarConnected: true, googleCalendarEmail: "barber@example.test", googleCalendarId: "primary", googleCalendarSyncError: null });
      expect(JSON.stringify(result)).not.toContain("encrypted-");
    });
  }
});
