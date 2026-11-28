import { route, json, parseBody } from "@/lib/api/http";
import { requireRole } from "@/lib/rbac";
import { createPackage, listPackagesAdmin } from "@/lib/booking/admin";
import { packageBody } from "@/lib/booking/schemas";
export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export const GET = route(async () => json({ packages: await listPackagesAdmin(await requireRole(["ADMIN"])) }));

export const POST = route(async (request) => {
  const actor = await requireRole(["ADMIN"]);
  return json({ package: await createPackage(actor, await parseBody(request, packageBody)) }, 201);
});
