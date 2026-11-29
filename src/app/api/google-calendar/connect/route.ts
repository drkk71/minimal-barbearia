import { NextResponse } from "next/server";
import { route } from "@/lib/api/http";
import { isGoogleCalendarConfigured, signOAuthState } from "@/lib/google-calendar";
import { authorizeBarber, barberBody, callbackUrl } from "../shared";
export const runtime = "nodejs";
export const dynamic = "force-dynamic";
export const GET = route(async (request) => {
  const { barberId } = barberBody.parse({ barberId: new URL(request.url).searchParams.get("barberId") });
  const { actor } = await authorizeBarber(barberId);
  if (!isGoogleCalendarConfigured()) return NextResponse.redirect(new URL("/painel?googleCalendar=not_configured", request.url));
  const state = signOAuthState({ barberId, userId: actor.id });
  const url = new URL("https://accounts.google.com/o/oauth2/v2/auth");
  url.search = new URLSearchParams({ client_id: process.env.GOOGLE_CLIENT_ID!, redirect_uri: callbackUrl(request),
    response_type: "code", scope: "https://www.googleapis.com/auth/calendar.events https://www.googleapis.com/auth/userinfo.email",
    access_type: "offline", prompt: "consent", include_granted_scopes: "true", state }).toString();
  const response = NextResponse.redirect(url);
  response.cookies.set("minimal_gcal_state", state, { httpOnly: true, sameSite: "lax", secure: new URL(request.url).protocol === "https:", path: "/api/google-calendar", maxAge: 900 });
  return response;
});
