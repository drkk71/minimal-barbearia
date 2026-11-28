import { route, json, parseBody, type Params } from "@/lib/api/http";
import { requireRole } from "@/lib/rbac";
import { adjustClientPackage } from "@/lib/booking/packages";
import { adjustPackageBody } from "@/lib/booking/schemas";
export const runtime = "nodejs";
export const dynamic = "force-dynamic";

/** Audited manual debit/refund of credits. */
export const POST = route(async (request, { params }: Params<"id">) => {
  const actor = await requireRole(["ADMIN"]);
  const body = await parseBody(request, adjustPackageBody);
  return json({ clientPackage: await adjustClientPackage(actor, { clientPackageId: (await params).id, ...body }) });
});
