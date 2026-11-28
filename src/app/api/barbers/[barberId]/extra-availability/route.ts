import { route, json, parseBody, parseQuery, type Params } from "@/lib/api/http";
import { requireBarberOrAdmin } from "@/lib/rbac";
import { addExtraAvailability, listExtraAvailability } from "@/lib/booking/schedule";
import { extraAvailabilityBody, rangeQuery } from "@/lib/booking/schemas";
export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export const GET = route(async (request, { params }: Params<"barberId">) => {
  const actor = await requireBarberOrAdmin();
  return json({ extraAvailability: await listExtraAvailability(actor, (await params).barberId, parseQuery(request, rangeQuery)) });
});

/** Extra opening on any date (Sunday/day off included); reflected immediately in /api/availability. */
export const POST = route(async (request, { params }: Params<"barberId">) => {
  const actor = await requireBarberOrAdmin();
  const { barberId } = await params;
  const body = await parseBody(request, extraAvailabilityBody);
  return json({ extraAvailability: await addExtraAvailability(actor, barberId, body) }, 201);
});
