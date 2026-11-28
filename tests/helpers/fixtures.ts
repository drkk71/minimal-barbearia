import "dotenv/config";
import { randomUUID } from "node:crypto";
import { prisma } from "../../src/lib/prisma";
import type { Actor } from "../../src/lib/booking/context";
import { zonedToUtc } from "../../src/lib/booking/time";

/**
 * Test data lives exclusively in the year 2099 (+ users tagged `vitest-`), so cleanup never touches
 * the base seed (18 services, 3 packages, Thiago ADMIN, Gustavo BARBER, cliente@minimal.test).
 */
export const TEST_EPOCH = new Date("2099-01-01T00:00:00Z");
export const TEST_EMAIL_PREFIX = "vitest-";
export const TEST_PROMO_PREFIX = "[vitest]";

export const at = (date: string, time: string) => zonedToUtc(date, time, "America/Sao_Paulo");

export async function seedActors() {
  const [thiagoUser, gustavoUser, thiago, gustavo] = await Promise.all([
    prisma.user.findUniqueOrThrow({ where: { email: "thiago@minimal.test" } }),
    prisma.user.findUniqueOrThrow({ where: { email: "gustavo@minimal.test" } }),
    prisma.barberProfile.findUniqueOrThrow({ where: { slug: "thiago" } }),
    prisma.barberProfile.findUniqueOrThrow({ where: { slug: "gustavo" } }),
  ]);
  const admin: Actor = { id: thiagoUser.id, role: thiagoUser.role };
  const barber: Actor = { id: gustavoUser.id, role: gustavoUser.role };
  return { admin, barber, thiago, gustavo, thiagoUser, gustavoUser };
}

export async function createClient(tag: string) {
  const user = await prisma.user.create({ data: { email: `${TEST_EMAIL_PREFIX}${tag}-${randomUUID().slice(0, 8)}@minimal.test`,
    name: `Cliente ${tag}`, role: "CLIENT" } });
  return { user, actor: { id: user.id, role: user.role } as Actor };
}

export async function serviceIds(...names: string[]) {
  const rows = await prisma.service.findMany({ where: { name: { in: names } } });
  return names.map((n) => {
    const row = rows.find((r) => r.name === n);
    if (!row) throw new Error(`seed service missing: ${n}`);
    return row.id;
  });
}

export async function packageId(name: string) {
  return (await prisma.package.findUniqueOrThrow({ where: { name } })).id;
}

/** Removes only rows created by the suite: 2099 data + vitest users/promotions. */
export async function cleanupTestData() {
  const testUsers = await prisma.user.findMany({ where: { email: { startsWith: TEST_EMAIL_PREFIX } }, select: { id: true } });
  const userIds = testUsers.map((u) => u.id);
  const appointments = await prisma.appointment.findMany({
    where: { OR: [{ startAt: { gte: TEST_EPOCH } }, { clientId: { in: userIds } }, { createdBy: { in: userIds } }] }, select: { id: true } });
  const appointmentIds = appointments.map((a) => a.id);
  await prisma.packageUsageLog.deleteMany({ where: { OR: [{ appointmentId: { in: appointmentIds } },
    { clientPackage: { clientId: { in: userIds } } }, { actorUserId: { in: userIds } }] } });
  await prisma.appointment.deleteMany({ where: { id: { in: appointmentIds } } });
  await prisma.clientPackage.deleteMany({ where: { clientId: { in: userIds } } });
  await prisma.timeBlock.deleteMany({ where: { endAt: { gt: TEST_EPOCH } } });
  await prisma.extraAvailability.deleteMany({ where: { date: { gte: TEST_EPOCH } } });
  await prisma.promotion.deleteMany({ where: { title: { startsWith: TEST_PROMO_PREFIX } } });
  await prisma.user.deleteMany({ where: { id: { in: userIds } } });
}

export const settled = <T>(results: PromiseSettledResult<T>[]) => ({
  ok: results.filter((r): r is PromiseFulfilledResult<T> => r.status === "fulfilled").map((r) => r.value),
  errors: results.filter((r): r is PromiseRejectedResult => r.status === "rejected").map((r) => r.reason as { code?: string }),
});
