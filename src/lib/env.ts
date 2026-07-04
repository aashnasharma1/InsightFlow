import { z } from "zod";

/**
 * Zod-validated environment variables. Import `env` instead of touching
 * `process.env` directly so missing/malformed config fails loudly at startup
 * rather than surfacing as an obscure runtime error deep in a request.
 *
 * Upstash + NextAuth vars are optional so the app boots in local dev without
 * rate limiting / a real secret; they're required for the production build.
 */
const envSchema = z.object({
  DATABASE_URL: z.string().url(),

  NEXTAUTH_SECRET: z.string().min(1).optional(),
  NEXTAUTH_URL: z.string().url().optional(),

  ADMIN_EMAIL: z.string().email().optional(),
  ADMIN_PASSWORD_HASH: z.string().min(1).optional(),

  UPSTASH_REDIS_REST_URL: z.string().url().optional(),
  UPSTASH_REDIS_REST_TOKEN: z.string().min(1).optional(),

  NODE_ENV: z
    .enum(["development", "test", "production"])
    .default("development"),
});

const parsed = envSchema.safeParse(process.env);

if (!parsed.success) {
  // Surface every invalid key at once instead of one-at-a-time.
  console.error(
    "❌ Invalid environment variables:",
    z.treeifyError(parsed.error),
  );
  throw new Error("Invalid environment variables");
}

export const env = parsed.data;
