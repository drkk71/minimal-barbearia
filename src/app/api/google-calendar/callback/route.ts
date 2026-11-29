import { NextRequest, NextResponse, after } from "next/server";
import { prisma } from "@/lib/prisma";
import { encryptToken, googleFetch, isGoogleCalendarConfigured, syncBarberUpcomingAppointments, verifyOAuthState } from "@/lib/google-calendar";
import { authorizeBarber, callbackUrl } from "../shared";
export const runtime = "nodejs";
export const dynamic = "force-dynamic";
export async function GET(request: NextRequest) {
  const finish = (status: string) => {
    const response = NextResponse.redirect(new URL(`/painel?googleCalendar=${status}`, request.url));
    response.cookies.set("minimal_gcal_state", "", { httpOnly: true, sameSite: "lax", secure: request.nextUrl.protocol === "https:", path: "/api/google-calendar", maxAge: 0 });
    return response;
  };
  try {
    const value = request.nextUrl.searchParams.get("state"), code = request.nextUrl.searchParams.get("code");
    if (!value || !code || request.nextUrl.searchParams.has("error") || value !== request.cookies.get("minimal_gcal_state")?.value || !isGoogleCalendarConfigured()) return finish("error");
    const state = verifyOAuthState(value);
    if (!state) return finish("error");
    const { actor, barber } = await authorizeBarber(state.barberId);
    if (actor.id !== state.userId) return finish("error");
    const tokenResponse = await googleFetch("https://oauth2.googleapis.com/token", { method: "POST", body: new URLSearchParams({
      code, client_id: process.env.GOOGLE_CLIENT_ID!, client_secret: process.env.GOOGLE_CLIENT_SECRET!, grant_type: "authorization_code", redirect_uri: callbackUrl(request),
    }) });
    if (!tokenResponse.ok) return finish("error");
    const tokens = await tokenResponse.json();
    if (typeof tokens.access_token !== "string" || !Number.isFinite(tokens.expires_in) || (!tokens.refresh_token && !barber.googleRefreshToken)) return finish("error");
    if (typeof tokens.scope === "string" && !tokens.scope.split(" ").includes("https://www.googleapis.com/auth/calendar.events")) return finish("error");
    const userResponse = await googleFetch("https://www.googleapis.com/oauth2/v2/userinfo", { headers: { Authorization: `Bearer ${tokens.access_token}` } });
    if (!userResponse.ok) return finish("error");
    const user = await userResponse.json();
    if (typeof user.email !== "string") return finish("error");
    if (barber.googleCalendarEmail && barber.googleCalendarEmail !== user.email && !tokens.refresh_token) return finish("error");
    await prisma.$transaction(async (tx) => {
      if (barber.googleCalendarEmail && barber.googleCalendarEmail !== user.email)
        await tx.appointment.updateMany({ where: { barberId: barber.id }, data: { googleEventId: null } });
      await tx.barberProfile.update({ where: { id: barber.id }, data: {
        googleCalendarConnected: true, googleCalendarId: "primary", googleCalendarEmail: user.email, googleCalendarSyncError: null,
        googleAccessToken: encryptToken(tokens.access_token), googleRefreshToken: tokens.refresh_token ? encryptToken(tokens.refresh_token) : barber.googleRefreshToken,
        googleTokenExpiresAt: new Date(Date.now() + tokens.expires_in * 1000),
      } });
    });
    after(async () => { await syncBarberUpcomingAppointments(barber.id); });
    return finish("connected");
  } catch { return finish("error"); }
}
