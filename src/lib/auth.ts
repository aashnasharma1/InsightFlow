import NextAuth from "next-auth";
import Credentials from "next-auth/providers/credentials";
import Google from "next-auth/providers/google";
import bcrypt from "bcryptjs";
import { z } from "zod";

import { env } from "@/lib/env";
import { prisma } from "@/lib/prisma";

/**
 * NextAuth config — JWT session strategy (no DB session table).
 *
 * Identities:
 *  - Registered users (User table, role USER) via Credentials or Google OAuth.
 *    Google-only accounts have passwordHash = null and can't use the
 *    credentials form.
 *  - The primary admin (ADMIN_EMAIL + ADMIN_PASSWORD_HASH in env, role ADMIN).
 *
 * The Google provider is registered only when GOOGLE_CLIENT_ID/SECRET are set;
 * the login/register UIs hide the button otherwise.
 *
 * The role is carried in the JWT so proxy.ts and route handlers can gate
 * without a DB round-trip per request.
 */
const credentialsSchema = z.object({
  email: z.string().email(),
  password: z.string().min(1),
});

export const googleEnabled = Boolean(
  env.GOOGLE_CLIENT_ID && env.GOOGLE_CLIENT_SECRET,
);

export const { handlers, auth, signIn, signOut } = NextAuth({
  // Resolve redirect/callback origins from the incoming request host instead
  // of a hardcoded NEXTAUTH_URL — otherwise sign-out from :3001 or production
  // bounces to whatever origin .env happens to pin (e.g. localhost:3000).
  // Safe here: Vercel and local dev both terminate the host header trustably.
  trustHost: true,
  session: { strategy: "jwt" },
  // Auth failures land on /login with ?error=… instead of the bare
  // /api/auth/error dead-end page.
  pages: { signIn: "/login", error: "/login" },
  providers: [
    ...(googleEnabled
      ? [
          Google({
            clientId: env.GOOGLE_CLIENT_ID,
            clientSecret: env.GOOGLE_CLIENT_SECRET,
          }),
        ]
      : []),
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

        // Registered users. OAuth-only accounts (no hash) can't use this form.
        const user = await prisma.user.findUnique({ where: { email } });
        if (!user?.passwordHash) return null;

        const valid = await bcrypt.compare(password, user.passwordHash);
        if (!valid) return null;

        return { id: user.id, email: user.email, name: user.name, role: user.role };
      },
    }),
  ],
  callbacks: {
    async jwt({ token, user, account }) {
      // Google sign-in: upsert the DB user so OAuth accounts get an id + role.
      if (account?.provider === "google" && user?.email) {
        // Google has already verified ownership of the email address.
        const dbUser = await prisma.user.upsert({
          where: { email: user.email },
          update: { name: user.name ?? undefined, emailVerified: new Date() },
          create: {
            name: user.name ?? user.email,
            email: user.email,
            emailVerified: new Date(),
          },
        });
        token.id = dbUser.id;
        token.role = dbUser.role;
        return token;
      }
      // Credentials sign-in.
      if (user) {
        token.id = user.id;
        token.role = user.role ?? "USER";
      }
      return token;
    },
    session({ session, token }) {
      if (session.user) {
        session.user.id = (token.id as string) ?? "";
        session.user.role = (token.role as "USER" | "ADMIN") ?? "USER";
      }
      return session;
    },
  },
});
