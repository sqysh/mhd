import NextAuth from "next-auth";
import Google from "next-auth/providers/google";
import { PrismaAdapter } from "@auth/prisma-adapter";
import prisma from "@/prisma/client";

export const { handlers, auth, signIn, signOut } = NextAuth({
  adapter: PrismaAdapter(prisma),
  providers: [
    Google({
      authorization: {
        params: {
          prompt: "select_account",
        },
      },
    }),
  ],
  session: { strategy: "database" },
  callbacks: {
    // Only allow sign-in for existing users with an admin role — revoked
    // admins (demoted to CLIENT) can't open a session at all.
    async signIn({ user }) {
      if (!user.email) return false;
      const existing = await prisma.user.findUnique({
        where: { email: user.email.toLowerCase() },
        select: { role: true },
      });
      return existing?.role === "ADMIN" || existing?.role === "SUPER_USER";
    },
    async session({ session, user }) {
      session.user.id = user.id;
      session.user.role = user.role ?? null; // no cast needed now
      return session;
    },
  },
  pages: {
    signIn: "/login",
    error: "/login",
  },
});
