import { route, json, parseBody, type Params } from "@/lib/api/http";
import { requireRole } from "@/lib/rbac";
import { deletePromotion, updatePromotion } from "@/lib/booking/admin";
import { promotionUpdateBody } from "@/lib/booking/schemas";
export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export const PATCH = route(async (request, { params }: Params<"id">) => {
  const actor = await requireRole(["ADMIN"]);
  return json({ promotion: await updatePromotion(actor, (await params).id, await parseBody(request, promotionUpdateBody)) });
});

export const DELETE = route(async (_request, { params }: Params<"id">) => {
  const actor = await requireRole(["ADMIN"]);
  await deletePromotion(actor, (await params).id);
  return new Response(null, { status: 204 });
});
