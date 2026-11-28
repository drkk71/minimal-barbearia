import { route, json } from "@/lib/api/http";
import { prisma } from "@/lib/prisma";
export const runtime = "nodejs";
export const dynamic = "force-dynamic";

/** Public list of active packages (purchase is in person; activation is ADMIN-only). */
export const GET = route(async () => json({ packages: await prisma.package.findMany({ where: { isActive: true }, orderBy: { priceCents: "desc" },
  select: { id: true, name: true, description: true, priceCents: true, validityDays: true, totalCredits: true,
    service: { select: { id: true, name: true, priceCents: true } } } }) }));
