import { z } from "zod";
import { route, json, parseQuery } from "@/lib/api/http";
import { requireRole } from "@/lib/rbac";
import { prisma } from "@/lib/prisma";
import { localDate } from "@/lib/booking/schemas";
import { localDayRange } from "@/lib/booking/time";
export const runtime = "nodejs";
export const dynamic = "force-dynamic";
export const GET = route(async (request) => {
  await requireRole(["ADMIN"]);
  const { date } = parseQuery(request, z.object({ date: localDate }));
  const { start, end } = localDayRange(date);
  const [appointments, activePackages] = await Promise.all([
    prisma.appointment.findMany({ where: { startAt: { gte: start, lt: end } }, select: { status: true, totalPriceCents: true } }),
    prisma.clientPackage.count({ where: { status: "ACTIVE", remainingCredits: { gt: 0 }, expiresAt: { gt: new Date() } } }),
  ]);
  return json({ summary: { appointments: appointments.length, completed: appointments.filter(a => a.status === "COMPLETED").length,
    noShows: appointments.filter(a => a.status === "NO_SHOW").length, activePackages,
    estimatedRevenueCents: appointments.filter(a => a.status === "COMPLETED").reduce((sum, a) => sum + a.totalPriceCents, 0) } });
});
