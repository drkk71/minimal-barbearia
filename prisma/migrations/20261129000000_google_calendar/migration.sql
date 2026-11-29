ALTER TABLE "BarberProfile"
  ADD COLUMN IF NOT EXISTS "googleCalendarConnected" BOOLEAN NOT NULL DEFAULT false,
  ADD COLUMN IF NOT EXISTS "googleCalendarEmail" TEXT,
  ADD COLUMN IF NOT EXISTS "googleCalendarId" TEXT,
  ADD COLUMN IF NOT EXISTS "googleAccessToken" TEXT,
  ADD COLUMN IF NOT EXISTS "googleRefreshToken" TEXT,
  ADD COLUMN IF NOT EXISTS "googleTokenExpiresAt" TIMESTAMP(3),
  ADD COLUMN IF NOT EXISTS "googleCalendarSyncError" TEXT;
ALTER TABLE "Appointment" ADD COLUMN IF NOT EXISTS "googleEventId" TEXT;
