import { route, json, parseBody, type Params } from "@/lib/api/http";
import { requireBarberOrAdmin } from "@/lib/rbac";
import { getWorkingHours, setWorkingHours } from "@/lib/booking/schedule";
import { workingHoursBody } from "@/lib/booking/schemas";
export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export const GET = route(async (_request, { params }: Params<"barberId">) => {
  const actor = await requireBarberOrAdmin();
  return json({ workingHours: await getWorkingHours(actor, (await params).barberId) });
});

/** BARBER edits only their own weekly schedule; ADMIN any. */
export const PUT = route(async (request, { params }: Params<"barberId">) => {
  const actor = await requireBarberOrAdmin();
  const { barberId } = await params;
  const { days } = await parseBody(request, workingHoursBody);
  return json({ workingHours: await setWorkingHours(actor, barberId, days) });
});
