import { auth } from "@/auth";
import { prisma } from "@/lib/prisma";
import type { UserRole } from "@prisma/client";
export class AuthorizationError extends Error {
  constructor(public readonly status: 401 | 403) {
    super(status === 401 ? "UNAUTHENTICATED" : "FORBIDDEN");
    this.name = "AuthorizationError";
  }
}
export async function requireAuth() {
  const session = await auth();
  if (!session?.user?.id) throw new AuthorizationError(401);
  // Read current privileges from the database: stale JWT roles never authorize writes.
  const user = await prisma.user.findUnique({ where: { id: session.user.id },
    select: { id: true, name: true, email: true, phone: true, role: true } });
  if (!user) throw new AuthorizationError(401);
  return user;
}
export async function requireRole(roles: readonly UserRole[]) {
  const user = await requireAuth();
  if (!roles.includes(user.role)) throw new AuthorizationError(403);
  return user;
}
export const requireBarberOrAdmin = () => requireRole(["BARBER", "ADMIN"]);
