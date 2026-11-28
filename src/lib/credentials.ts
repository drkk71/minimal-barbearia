import { z } from "zod";
import { compare } from "bcryptjs";
import { prisma } from "./prisma";
export const credentialsSchema = z.object({
  email: z.email().transform((value) => value.trim().toLowerCase()),
  password: z.string().min(1).max(128),
});
export async function verifyCredentials(input: unknown) {
  const parsed = credentialsSchema.safeParse(input);
  if (!parsed.success) return null;
  const user = await prisma.user.findUnique({ where: { email: parsed.data.email } });
  // A valid fixed hash makes nonexistent users follow the same expensive comparison path.
  const valid = await compare(parsed.data.password, user?.passwordHash ??
    "$2b$12$LQv3c1yqBWVHxkd0LHAkCOYz6Ttxj1KVhDsfm52fB8f5XyWsfhJ8K");
  if (!user?.passwordHash || !valid) return null;
  return { id: user.id, email: user.email, name: user.name, image: user.image, role: user.role };
}
