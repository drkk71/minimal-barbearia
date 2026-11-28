import { route, json, type Params } from "@/lib/api/http";
import { requireAuth } from "@/lib/rbac";
import { getAppointment } from "@/lib/booking/appointments";
export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export const GET = route(async (_request, { params }: Params<"id">) => {
  const actor = await requireAuth();
  return json({ appointment: await getAppointment(actor, (await params).id) });
});
