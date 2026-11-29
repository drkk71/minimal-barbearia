import { route, json, parseBody, type Params } from "@/lib/api/http";
import { requireBarberOrAdmin } from "@/lib/rbac";
import { syncAppointmentCancelled } from "@/lib/google-calendar";
import { updateAppointmentStatus } from "@/lib/booking/appointments";
import { statusBody } from "@/lib/booking/schemas";
export const runtime = "nodejs";
export const dynamic = "force-dynamic";

/** One-tap status change for the agenda's barber or ADMIN. */
export const PATCH = route(async (request, { params }: Params<"id">) => {
  const actor = await requireBarberOrAdmin();
  const { status } = await parseBody(request, statusBody);
  const appointment = await updateAppointmentStatus(actor, (await params).id, status);
  if (status === "CANCELLED") await syncAppointmentCancelled(appointment.id);
  return json({ appointment });
});
