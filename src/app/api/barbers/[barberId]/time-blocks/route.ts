import { route, json, parseBody, parseQuery, type Params } from "@/lib/api/http";
import { requireBarberOrAdmin } from "@/lib/rbac";
import { addTimeBlock, listTimeBlocks } from "@/lib/booking/schedule";
import { rangeQuery, timeBlockBody } from "@/lib/booking/schemas";
import { localDayRange } from "@/lib/booking/time";
export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export const GET = route(async (request, { params }: Params<"barberId">) => {
  const actor = await requireBarberOrAdmin();
  const { from, to } = parseQuery(request, rangeQuery);
  return json({ timeBlocks: await listTimeBlocks(actor, (await params).barberId, {
    from: from ? localDayRange(from).start : undefined, to: to ? localDayRange(to).end : undefined }) });
});

/** Lock a range ({startAt,endAt}) or a whole local day ({date}). */
export const POST = route(async (request, { params }: Params<"barberId">) => {
  const actor = await requireBarberOrAdmin();
  const { barberId } = await params;
  const body = await parseBody(request, timeBlockBody);
  return json({ timeBlock: await addTimeBlock(actor, barberId, body) }, 201);
});
