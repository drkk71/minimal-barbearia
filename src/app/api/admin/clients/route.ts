import { z } from "zod";
import { route, json, parseQuery } from "@/lib/api/http";
import { requireRole } from "@/lib/rbac";
import { searchClients } from "@/lib/booking/admin";
export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const query = z.object({ q: z.string().max(80).default("") });

export const GET = route(async (request) => {
  const actor = await requireRole(["ADMIN"]);
  return json({ clients: await searchClients(actor, parseQuery(request, query).q) });
});
