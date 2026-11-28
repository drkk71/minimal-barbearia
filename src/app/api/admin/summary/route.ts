import { z } from "zod";
import { route, json, parseQuery } from "@/lib/api/http";
import { requireRole } from "@/lib/rbac";
import { getAdminSummary } from "@/lib/booking/admin";
import { localDate } from "@/lib/booking/schemas";
export const runtime = "nodejs";
export const dynamic = "force-dynamic";
export const GET = route(async (request) => {
  const actor = await requireRole(["ADMIN"]);
  const { date } = parseQuery(request, z.object({ date: localDate }));
  return json({ summary: await getAdminSummary(actor, date) });
});
