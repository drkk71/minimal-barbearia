import { route, json, parseBody, type Params } from "@/lib/api/http";
import { requireAuth } from "@/lib/rbac";
import { syncAppointmentCancelled } from "@/lib/google-calendar";
import { cancelAppointment } from "@/lib/booking/appointments";
import { cancelBody } from "@/lib/booking/schemas";
export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export const POST = route(async (request, { params }: Params<"id">) => {
  const actor = await requireAuth();
  const body = await parseBody(request, cancelBody);
  const result = await cancelAppointment(actor, (await params).id, body);
  await syncAppointmentCancelled(result.appointment.id);
  return json(result);
});
