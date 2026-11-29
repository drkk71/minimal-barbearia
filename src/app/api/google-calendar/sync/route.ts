import { json, route, parseBody } from "@/lib/api/http";
import { syncBarberUpcomingAppointments } from "@/lib/google-calendar";
import { authorizeBarber, barberBody } from "../shared";
export const runtime = "nodejs";
export const dynamic = "force-dynamic";
export const POST = route(async (request) => {
  const { barberId } = await parseBody(request, barberBody);
  await authorizeBarber(barberId);
  return json({ ok: true, ...await syncBarberUpcomingAppointments(barberId) });
});
