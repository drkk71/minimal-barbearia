ALTER TABLE "Promotion" ADD COLUMN "daysOfWeek" INTEGER[] NOT NULL DEFAULT ARRAY[]::INTEGER[];
ALTER TABLE "Promotion" ADD CONSTRAINT "promotion_days_of_week_valid"
  CHECK ("daysOfWeek" <@ ARRAY[0,1,2,3,4,5,6]::INTEGER[]);
