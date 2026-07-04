import NextAuth from "next-auth";
import Credentials from "next-auth/providers/credentials";
import bcrypt from "bcryptjs";
import { z } from "zod";

import { env } from "@/lib/env";

/**
 * NextAuth config — single admin account, Credentials provider, JWT session
 * strategy (no DB adapter / sessions table). Admin identity lives in env vars
 * (ADMIN_EMAIL + ADMIN_PASSWORD_HASH), not a User table. See DECISIONS.md.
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

        if (!env.ADMIN_EMAIL || !env.ADMIN_PASSWORD_HASH) return null;
        if (email !== env.ADMIN_EMAIL) return null;

        const valid = await bcrypt.compare(password, env.ADMIN_PASSWORD_HASH);
        if (!valid) return null;

        return { id: "admin", email, name: "Admin" };
      },
    }),
  ],
});
