import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { requireBarberOrAdmin } from "@/lib/rbac";
import { HttpError } from "@/lib/api/http";
export const barberBody = z.object({ barberId: z.string().min(1) });
export const callbackUrl = (request: Request) => new URL("/api/google-calendar/callback", request.url).toString();
export async function authorizeBarber(barberId: string) {
  const actor = await requireBarberOrAdmin();
  const barber = await prisma.barberProfile.findUnique({ where: { id: barberId } });
  if (!barber) throw new HttpError(404, "NOT_FOUND");
  if (actor.role !== "ADMIN" && barber.userId !== actor.id) throw new HttpError(403, "FORBIDDEN");
  return { actor, barber };
}
