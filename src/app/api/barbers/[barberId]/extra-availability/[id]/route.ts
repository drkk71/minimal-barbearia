import { route, type Params } from "@/lib/api/http";
import { requireBarberOrAdmin } from "@/lib/rbac";
import { removeExtraAvailability } from "@/lib/booking/schedule";
export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export const DELETE = route(async (_request, { params }: Params<"barberId" | "id">) => {
  const actor = await requireBarberOrAdmin();
  const { barberId, id } = await params;
  await removeExtraAvailability(actor, barberId, id);
  return new Response(null, { status: 204 });
});
