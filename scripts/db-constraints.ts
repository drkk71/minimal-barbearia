import "dotenv/config";
import { prisma } from "../src/lib/prisma";
export async function installConstraints() {
  await prisma.$executeRawUnsafe('CREATE EXTENSION IF NOT EXISTS btree_gist');
  await prisma.$executeRawUnsafe(`DO $$ BEGIN
    IF NOT EXISTS (SELECT 1 FROM pg_constraint WHERE conname = 'appointment_no_overlap') THEN
      ALTER TABLE "Appointment" ADD CONSTRAINT appointment_no_overlap
      EXCLUDE USING gist ("barberId" WITH =, tstzrange("startAt", "endAt", '[)') WITH &&)
      WHERE (status IN ('CONFIRMED', 'IN_PROGRESS'));
    END IF;
  END $$`);
  const checks = [
    ["Appointment", "appointment_valid_range", '"endAt" > "startAt" AND "totalDurationMinutes" > 0 AND "totalPriceCents" >= 0'],
    ["TimeBlock", "timeblock_valid_range", '"endAt" > "startAt"'],
    ["Service", "service_valid_amounts", '"durationMinutes" > 0 AND "priceCents" >= 0'],
    ["ClientPackage", "package_valid_balance", '"remainingCredits" >= 0 AND "remainingCredits" <= "totalCredits" AND "totalCredits" > 0 AND "expiresAt" > "purchasedAt"'],
    ["WorkingHours", "workinghours_valid_day", '"dayOfWeek" BETWEEN 0 AND 6'],
    ["ShopSettings", "settings_valid_intervals", '"slotIntervalMinutes" > 0 AND "minBookingLeadMinutes" >= 0 AND "minCancelLeadMinutes" >= 0'],
    ["Promotion", "promotion_valid_discount", '"endsAt" > "startsAt" AND "discountValue" >= 0 AND ("discountType" != \'PERCENT\' OR "discountValue" <= 100)'],
    ["Package", "package_valid_values", '"priceCents" >= 0 AND "validityDays" > 0 AND "totalCredits" > 0'],
  ];
  for (const [table, name, expression] of checks) await prisma.$executeRawUnsafe(`DO $$ BEGIN
    IF NOT EXISTS (SELECT 1 FROM pg_constraint WHERE conname = '${name}') THEN
      ALTER TABLE "${table}" ADD CONSTRAINT ${name} CHECK (${expression});
    END IF;
  END $$`);
  console.log("Database constraints installed (btree_gist, atomic overlap exclusion, value checks).");
}
installConstraints().catch((error: unknown) => { console.error(error); process.exitCode = 1; }).finally(() => prisma.$disconnect());
