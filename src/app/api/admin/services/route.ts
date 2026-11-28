import { route, json, parseBody } from "@/lib/api/http";
import { requireRole } from "@/lib/rbac";
import { createService, listServicesAdmin } from "@/lib/booking/admin";
import { serviceBody } from "@/lib/booking/schemas";
export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export const GET = route(async () => json({ services: await listServicesAdmin(await requireRole(["ADMIN"])) }));

export const POST = route(async (request) => {
  const actor = await requireRole(["ADMIN"]);
  return json({ service: await createService(actor, await parseBody(request, serviceBody)) }, 201);
});
