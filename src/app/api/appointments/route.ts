import { route, json, parseBody, parseQuery } from "@/lib/api/http";
import { requireAuth } from "@/lib/rbac";
import { syncAppointmentCreated } from "@/lib/google-calendar";
import { createAppointment, listAppointments } from "@/lib/booking/appointments";
import { createAppointmentBody, listAppointmentsQuery } from "@/lib/booking/schemas";
export const runtime = "nodejs";
export const dynamic = "force-dynamic";

/** Scoped by role: CLIENT → own, BARBER → own agenda, ADMIN → all. */
export const GET = route(async (request) => {
  const actor = await requireAuth();
  return json({ appointments: await listAppointments(actor, parseQuery(request, listAppointmentsQuery)) });
});

/** Atomic booking; 409 SLOT_UNAVAILABLE when the slot was taken concurrently. */
export const POST = route(async (request) => {
  const actor = await requireAuth();
  const body = await parseBody(request, createAppointmentBody);
  const appointment = await createAppointment(actor, body);
  await syncAppointmentCreated(appointment.id);
  return json({ appointment }, 201);
});
