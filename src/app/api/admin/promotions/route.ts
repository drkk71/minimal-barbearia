import { route, json, parseBody } from "@/lib/api/http";
import { requireRole } from "@/lib/rbac";
import { createPromotion, listPromotions } from "@/lib/booking/admin";
import { promotionBody } from "@/lib/booking/schemas";
export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export const GET = route(async () => json({ promotions: await listPromotions(await requireRole(["ADMIN"])) }));

export const POST = route(async (request) => {
  const actor = await requireRole(["ADMIN"]);
  return json({ promotion: await createPromotion(actor, await parseBody(request, promotionBody)) }, 201);
});
