import { prisma } from "@/lib/prisma";
import { requireBarberOrAdmin } from "@/lib/rbac";
import { json, route } from "@/lib/api/http";
import { isGoogleCalendarConfigured } from "@/lib/google-calendar";
import { callbackUrl } from "../shared";
export const runtime = "nodejs";
export const dynamic = "force-dynamic";
export const GET = route(async (request) => {
  const actor = await requireBarberOrAdmin();
  const barbers = await prisma.barberProfile.findMany({ where: { isActive: true, ...(actor.role === "ADMIN" ? {} : { userId: actor.id }) },
    select: { id: true, displayName: true, slug: true, googleCalendarConnected: true, googleCalendarEmail: true, googleCalendarId: true, googleCalendarSyncError: true }, orderBy: { sortOrder: "asc" } });
  return json({ configured: isGoogleCalendarConfigured(), callbackUrl: callbackUrl(request), barbers: barbers.map(b => ({
    id: b.id, name: b.displayName, slug: b.slug, connected: b.googleCalendarConnected,
    email: b.googleCalendarEmail, calendarId: b.googleCalendarId, lastError: b.googleCalendarSyncError,
  })) });
});
