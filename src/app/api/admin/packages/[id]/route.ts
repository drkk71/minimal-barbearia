import { route, json, parseBody, type Params } from "@/lib/api/http";
import { requireRole } from "@/lib/rbac";
import { updatePackage } from "@/lib/booking/admin";
import { packageUpdateBody } from "@/lib/booking/schemas";
export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export const PATCH = route(async (request, { params }: Params<"id">) => {
  const actor = await requireRole(["ADMIN"]);
  return json({ package: await updatePackage(actor, (await params).id, await parseBody(request, packageUpdateBody)) });
});
