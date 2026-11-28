CREATE EXTENSION IF NOT EXISTS btree_gist;

ALTER TABLE "Appointment" ADD CONSTRAINT appointment_no_overlap
EXCLUDE USING gist ("barberId" WITH =, tstzrange("startAt", "endAt", '[)') WITH &&)
WHERE (status IN ('CONFIRMED', 'IN_PROGRESS'));

ALTER TABLE "Appointment" ADD CONSTRAINT appointment_valid_range CHECK
("endAt" > "startAt" AND "totalDurationMinutes" > 0 AND "totalPriceCents" >= 0);
ALTER TABLE "TimeBlock" ADD CONSTRAINT timeblock_valid_range CHECK ("endAt" > "startAt");
ALTER TABLE "Service" ADD CONSTRAINT service_valid_amounts CHECK ("durationMinutes" > 0 AND "priceCents" >= 0);
ALTER TABLE "ClientPackage" ADD CONSTRAINT package_valid_balance CHECK
("remainingCredits" >= 0 AND "remainingCredits" <= "totalCredits" AND "totalCredits" > 0 AND "expiresAt" > "purchasedAt");
ALTER TABLE "WorkingHours" ADD CONSTRAINT workinghours_valid_day CHECK ("dayOfWeek" BETWEEN 0 AND 6);
ALTER TABLE "ShopSettings" ADD CONSTRAINT settings_valid_intervals CHECK
("slotIntervalMinutes" > 0 AND "minBookingLeadMinutes" >= 0 AND "minCancelLeadMinutes" >= 0);
ALTER TABLE "Promotion" ADD CONSTRAINT promotion_valid_discount CHECK
("endsAt" > "startsAt" AND "discountValue" >= 0 AND ("discountType" != 'PERCENT' OR "discountValue" <= 100));
ALTER TABLE "Package" ADD CONSTRAINT package_valid_values CHECK
("priceCents" >= 0 AND "validityDays" > 0 AND "totalCredits" > 0);
