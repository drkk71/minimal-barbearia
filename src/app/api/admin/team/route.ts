import { route, json, parseBody } from "@/lib/api/http";
import { requireRole } from "@/lib/rbac";
import { createBarber, listTeam } from "@/lib/booking/admin";
import { barberBody } from "@/lib/booking/schemas";
export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export const GET = route(async () => json({ team: await listTeam(await requireRole(["ADMIN"])) }));

/** Hire a barber (BARBER account + profile + default weekly schedule). */
export const POST = route(async (request) => {
  const actor = await requireRole(["ADMIN"]);
  return json({ barber: await createBarber(actor, await parseBody(request, barberBody)) }, 201);
});
