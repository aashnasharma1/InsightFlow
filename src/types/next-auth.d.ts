import type { DefaultSession } from "next-auth";

/** Module augmentation: carry id + role through user, session, and JWT. */
declare module "next-auth" {
  interface User {
    // Optional: OAuth profile objects (Google) don't carry a role; the JWT
    // callback resolves it from the DB.
    role?: "USER" | "ADMIN";
  }

  interface Session {
    user: {
      id: string;
      role: "USER" | "ADMIN";
    } & DefaultSession["user"];
  }
}

declare module "next-auth/jwt" {
  interface JWT {
    id?: string;
    role?: "USER" | "ADMIN";
  }
}
