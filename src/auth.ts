import NextAuth from "next-auth";
import Credentials from "next-auth/providers/credentials";
import Google from "next-auth/providers/google";
import { PrismaAdapter } from "@auth/prisma-adapter";
import { prisma } from "@/lib/prisma";
import { verifyCredentials } from "@/lib/credentials";
import { isGoogleAuthConfigured } from "@/lib/auth-config";
export { isGoogleAuthConfigured } from "@/lib/auth-config";

export const { handlers, auth, signIn, signOut } = NextAuth({
  adapter: PrismaAdapter(prisma),
  session: { strategy: "jwt", maxAge: 60 * 60 * 24 * 7 },
  providers: [
    Credentials({
      credentials: { email: { type: "email", label: "E-mail" }, password: { type: "password", label: "Senha" } },
      authorize: verifyCredentials,
    }),
    ...(isGoogleAuthConfigured ? [Google({
      clientId: process.env.GOOGLE_CLIENT_ID!, clientSecret: process.env.GOOGLE_CLIENT_SECRET!,
    })] : []),
  ],
  callbacks: {
    async jwt({ token, user }) {
      if (user) { token.sub = user.id; token.role = user.role ?? "CLIENT"; }
      return token;
    },
    async session({ session, token }) {
      if (token.sub) {
        session.user.id = token.sub;
        session.user.role = token.role === "ADMIN" || token.role === "BARBER" ? token.role : "CLIENT";
      }
      return session;
    },
  },
  // Auth.js defaults are HttpOnly, SameSite=Lax and Secure in HTTPS environments.
});
