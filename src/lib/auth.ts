import NextAuth from "next-auth";
import Credentials from "next-auth/providers/credentials";
import bcrypt from "bcryptjs";
import { z } from "zod";

import { env } from "@/lib/env";
import { prisma } from "@/lib/prisma";

/**
 * NextAuth config — Credentials provider, JWT session strategy (no DB
 * session table).
 *
 * Two kinds of identities:
 *  - Registered users (User table, role USER) — required to submit feedback.
 *  - The primary admin (ADMIN_EMAIL + ADMIN_PASSWORD_HASH in env, role ADMIN)
 *    — the dashboard/admin APIs check `role === "ADMIN"`.
 *
 * The role is carried in the JWT so proxy.ts and route handlers can gate
 * without a DB round-trip per request.
 */
const credentialsSchema = z.object({
  email: z.string().email(),
  password: z.string().min(1),
});

export const { handlers, auth, signIn, signOut } = NextAuth({
  session: { strategy: "jwt" },
  pages: { signIn: "/login" },
  providers: [
    Credentials({
      credentials: {
        email: { label: "Email", type: "email" },
        password: { label: "Password", type: "password" },
      },
      async authorize(raw) {
        const parsed = credentialsSchema.safeParse(raw);
        if (!parsed.success) return null;

        const { email, password } = parsed.data;

        // Env-var admin takes precedence (never stored in the DB).
        if (env.ADMIN_EMAIL && env.ADMIN_PASSWORD_HASH && email === env.ADMIN_EMAIL) {
          const valid = await bcrypt.compare(password, env.ADMIN_PASSWORD_HASH);
          if (!valid) return null;
          return { id: "admin", email, name: "Admin", role: "ADMIN" as const };
        }

        // Registered users.
        const user = await prisma.user.findUnique({ where: { email } });
        if (!user) return null;

        const valid = await bcrypt.compare(password, user.passwordHash);
        if (!valid) return null;

        return { id: user.id, email: user.email, name: user.name, role: user.role };
      },
    }),
  ],
  callbacks: {
    jwt({ token, user }) {
      // On sign-in, persist id + role into the token.
      if (user) {
        token.id = user.id;
        token.role = user.role;
      }
      return token;
    },
    session({ session, token }) {
      if (session.user) {
        session.user.id = token.id as string;
        session.user.role = token.role as "USER" | "ADMIN";
      }
      return session;
    },
  },
});
