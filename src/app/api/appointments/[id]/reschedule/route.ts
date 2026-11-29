import { route, json, parseBody, type Params } from "@/lib/api/http";
import { requireAuth } from "@/lib/rbac";
import { isGoogleCalendarConfigured, syncAppointmentRescheduled } from "@/lib/google-calendar";
import { getAppointment, rescheduleAppointment } from "@/lib/booking/appointments";
import { rescheduleBody } from "@/lib/booking/schemas";
export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export const POST = route(async (request, { params }: Params<"id">) => {
  const actor = await requireAuth();
  const body = await parseBody(request, rescheduleBody);
  const id = (await params).id;
  const previous = isGoogleCalendarConfigured() ? await getAppointment(actor, id) : null;
  const appointment = await rescheduleAppointment(actor, id, body);
  await syncAppointmentRescheduled(appointment.id, previous?.barberId);
  return json({ appointment });
});
