import { prisma } from "@/lib/prisma";
import { json, route, parseBody } from "@/lib/api/http";
import { decryptToken, googleFetch } from "@/lib/google-calendar";
import { authorizeBarber, barberBody } from "../shared";
export const runtime = "nodejs";
export const dynamic = "force-dynamic";
export const POST = route(async (request) => {
  const { barberId } = await parseBody(request, barberBody);
  const { barber } = await authorizeBarber(barberId);
  try {
    const token = barber.googleRefreshToken || barber.googleAccessToken;
    if (token) await googleFetch("https://oauth2.googleapis.com/revoke", { method: "POST", body: new URLSearchParams({ token: decryptToken(token) }) });
  } catch { /* Revocation is best effort; local disconnect must remain available. */ }
  await prisma.$transaction([
    prisma.barberProfile.update({ where: { id: barberId }, data: { googleCalendarConnected: false, googleCalendarEmail: null,
      googleCalendarId: null, googleAccessToken: null, googleRefreshToken: null, googleTokenExpiresAt: null, googleCalendarSyncError: null } }),
    // Event ids belong to the disconnected account, never reuse them on another account.
    prisma.appointment.updateMany({ where: { barberId }, data: { googleEventId: null } }),
  ]);
  return json({ ok: true });
});
