import { route, json } from "@/lib/api/http";
import { requireAuth } from "@/lib/rbac";
import { listClientPackages } from "@/lib/booking/packages";
export const runtime = "nodejs";
export const dynamic = "force-dynamic";

/** The signed-in client's packages: balance, validity and usage history. */
export const GET = route(async () => {
  const user = await requireAuth();
  return json({ packages: await listClientPackages(user.id) });
});
