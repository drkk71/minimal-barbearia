import { route, json, parseBody, parseQuery } from "@/lib/api/http";
import { requireRole } from "@/lib/rbac";
import { listClientPackagesAdmin } from "@/lib/booking/admin";
import { activateClientPackage, expireStalePackages } from "@/lib/booking/packages";
import { activatePackageBody, clientPackagesQuery } from "@/lib/booking/schemas";
export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export const GET = route(async (request) => {
  const actor = await requireRole(["ADMIN"]);
  await expireStalePackages();
  return json({ clientPackages: await listClientPackagesAdmin(actor, parseQuery(request, clientPackagesQuery)) });
});

/** In-person purchase: activate a package for a client (credits + validity + audit log). */
export const POST = route(async (request) => {
  const actor = await requireRole(["ADMIN"]);
  return json({ clientPackage: await activateClientPackage(actor, await parseBody(request, activatePackageBody)) }, 201);
});
