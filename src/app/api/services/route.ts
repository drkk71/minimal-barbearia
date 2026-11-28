import { route, json } from "@/lib/api/http";
import { listCatalog } from "@/lib/booking/pricing";
export const runtime = "nodejs";
export const dynamic = "force-dynamic";

/** Public catalogue: active services with the promotion active right now applied. */
export const GET = route(async () => json({ services: await listCatalog() }));
