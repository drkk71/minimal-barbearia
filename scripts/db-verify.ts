import "dotenv/config";
import assert from "node:assert/strict";
import { prisma } from "../src/lib/prisma";
async function main() {
  const counts = {
    services: await prisma.service.count(), packages: await prisma.package.count(),
    barbers: await prisma.barberProfile.count(), settings: await prisma.shopSettings.count(),
    workingHours: await prisma.workingHours.count(), users: await prisma.user.count(),
  };
  assert.deepEqual(counts, { services: 18, packages: 3, barbers: 2, settings: 1, workingHours: 14, users: 3 });
  const offers = await prisma.promotion.findMany({ include: { service: true } });
  assert.equal(offers.length, 5, "Only the five official promotions are seeded");
  const expected = new Map([["Corte", 3000], ["Corte e Barba", 5000], ["Corte, Barba e Sobrancelha", 5500], ["Corte e Sobrancelha", 3800], ["Barba", 2000]]);
  for (const offer of offers) {
    assert.equal(offer.title, `Seg a Qua · ${offer.service.name}`);
    assert.equal(offer.discountValue, expected.get(offer.service.name));
    assert.equal(offer.service.priceCents - offer.discountValue, 500);
    assert.equal(offer.discountType, "FIXED_PRICE");
    assert.deepEqual(offer.daysOfWeek, [1, 2, 3]);
    assert.equal(offer.isActive && offer.showOnLanding, true);
    assert.equal(offer.startsAt.toISOString(), "2025-01-01T00:00:00.000Z");
    assert.equal(offer.endsAt.toISOString(), "2099-12-31T23:59:59.000Z");
    expected.delete(offer.service.name);
  }
  assert.equal(expected.size, 0);
  assert.equal(await prisma.service.count({ where: { promotions: { none: {} } } }), 13);
  for (const slug of ["thiago", "gustavo"]) {
    const barber = await prisma.barberProfile.findUniqueOrThrow({ where: { slug }, include: { workingHours: true } });
    assert.equal(barber.workingHours.length, 7);
    for (const hours of barber.workingHours) {
      assert.equal(hours.breakStart, null, `${slug}, day ${hours.dayOfWeek}: breakStart must be null`);
      assert.equal(hours.breakEnd, null, `${slug}, day ${hours.dayOfWeek}: breakEnd must be null`);
    }
  }
  const extensions = await prisma.$queryRaw<{ extname: string }[]>`SELECT extname FROM pg_extension WHERE extname = 'btree_gist'`;
  assert.equal(extensions.length, 1);
  const version = await prisma.$queryRaw<{ version: string }[]>`SELECT version()`;
  await prisma.$transaction(async (tx) => {
    const rows = await tx.$queryRaw<{ id: string }[]>`SELECT id FROM "BarberProfile" ORDER BY id LIMIT 1 FOR UPDATE`;
    assert.equal(rows.length, 1);
  });
  const settings = await prisma.shopSettings.findUniqueOrThrow({ where: { id: "default" } });
  assert.equal(settings.slotIntervalMinutes, 30);
  assert.equal(settings.minBookingLeadMinutes, 0);
  assert.equal(settings.minCancelLeadMinutes, 0);
  assert.equal(settings.timezone, "America/Sao_Paulo");
  console.log(JSON.stringify({ counts, seededBreaksNull: true, btreeGist: true, selectForUpdate: true, postgresVersion: version[0].version }, null, 2));
}
main().catch((error: unknown) => { console.error(error); process.exitCode = 1; }).finally(() => prisma.$disconnect());
