import { route, json, parseBody, type Params } from "@/lib/api/http";
import { requireRole } from "@/lib/rbac";
import { updateBarberProfile } from "@/lib/booking/admin";
import { barberUpdateBody } from "@/lib/booking/schemas";
export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export const PATCH = route(async (request, { params }: Params<"barberId">) => {
  const actor = await requireRole(["ADMIN"]);
  return json({ barber: await updateBarberProfile(actor, (await params).barberId, await parseBody(request, barberUpdateBody)) });
});
