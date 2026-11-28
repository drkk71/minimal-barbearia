import { route, json, parseBody, type Params } from "@/lib/api/http";
import { requireBarberOrAdmin } from "@/lib/rbac";
import { updateAppointmentStatus } from "@/lib/booking/appointments";
import { statusBody } from "@/lib/booking/schemas";
export const runtime = "nodejs";
export const dynamic = "force-dynamic";

/** One-tap status change for the agenda's barber or ADMIN. */
export const PATCH = route(async (request, { params }: Params<"id">) => {
  const actor = await requireBarberOrAdmin();
  const { status } = await parseBody(request, statusBody);
  return json({ appointment: await updateAppointmentStatus(actor, (await params).id, status) });
});
