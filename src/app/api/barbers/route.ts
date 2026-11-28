import { route, json } from "@/lib/api/http";
import { prisma } from "@/lib/prisma";
export const runtime = "nodejs";
export const dynamic = "force-dynamic";

/** Public list of active barbers (for /agendar and the landing page). */
export const GET = route(async () => json({ barbers: await prisma.barberProfile.findMany({ where: { isActive: true },
  orderBy: [{ sortOrder: "asc" }, { id: "asc" }], select: { id: true, slug: true, displayName: true, bio: true, avatarUrl: true } }) }));
