import { route, json, parseQuery } from "@/lib/api/http";
import { getAvailability } from "@/lib/booking/availability";
import { quoteServices } from "@/lib/booking/pricing";
import { availabilityQuery } from "@/lib/booking/schemas";
export const runtime = "nodejs";
export const dynamic = "force-dynamic";

/** GET /api/availability?date=YYYY-MM-DD&barber=<id|slug|any>&services=id1,id2 — public, no login barrier. */
export const GET = route(async (request) => {
  const query = parseQuery(request, availabilityQuery);
  const quote = await quoteServices(query.services);
  const availability = await getAvailability({ date: query.date, barber: query.barber, durationMinutes: quote.totalDurationMinutes });
  return json({ ...availability, quote });
});
