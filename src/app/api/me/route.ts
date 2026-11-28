import { route, json } from "@/lib/api/http";
import { requireAuth } from "@/lib/rbac";
import { prisma } from "@/lib/prisma";
export const runtime = "nodejs";
export const dynamic = "force-dynamic";

/** Current user with live role and own barber profile (if staff). */
export const GET = route(async () => {
  const user = await requireAuth();
  const barberProfile = await prisma.barberProfile.findUnique({ where: { userId: user.id }, select: { id: true, slug: true, displayName: true } });
  return json({ user, barberProfile });
});
