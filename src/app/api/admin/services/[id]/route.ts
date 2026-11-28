import { route, json, parseBody, type Params } from "@/lib/api/http";
import { requireRole } from "@/lib/rbac";
import { updateService } from "@/lib/booking/admin";
import { serviceUpdateBody } from "@/lib/booking/schemas";
export const runtime = "nodejs";
export const dynamic = "force-dynamic";

/** Edit price/duration/order or (de)activate. Services are never hard-deleted (appointment snapshots reference them). */
export const PATCH = route(async (request, { params }: Params<"id">) => {
  const actor = await requireRole(["ADMIN"]);
  return json({ service: await updateService(actor, (await params).id, await parseBody(request, serviceUpdateBody)) });
});
