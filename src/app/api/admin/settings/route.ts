import { route, json, parseBody } from "@/lib/api/http";
import { requireRole } from "@/lib/rbac";
import { readSettings, updateSettings } from "@/lib/booking/admin";
import { settingsBody } from "@/lib/booking/schemas";
export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export const GET = route(async () => json({ settings: await readSettings(await requireRole(["ADMIN"])) }));

export const PATCH = route(async (request) => {
  const actor = await requireRole(["ADMIN"]);
  return json({ settings: await updateSettings(actor, await parseBody(request, settingsBody)) });
});
