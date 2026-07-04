import { z } from "zod";

/**
 * Zod-validated environment variables. Import `env` instead of touching
 * `process.env` directly so missing/malformed config fails loudly at startup
 * rather than surfacing as an obscure runtime error deep in a request.
 *
 * Upstash + NextAuth vars are optional so the app boots in local dev without
 * rate limiting / a real secret; they're required for the production build.
 */
/**
 * Wrap an optional env var so an empty string (a var declared in .env but left
 * blank) is treated as "absent" rather than failing the inner validator.
 */
function optionalString<T extends z.ZodType>(schema: T) {
  return z.preprocess(
    (v) => (v === "" ? undefined : v),
    schema.optional(),
  );
}

const envSchema = z.object({
  DATABASE_URL: z.string().url(),

  NEXTAUTH_SECRET: optionalString(z.string().min(1)),
  NEXTAUTH_URL: optionalString(z.string().url()),

  ADMIN_EMAIL: optionalString(z.string().email()),
  ADMIN_PASSWORD_HASH: optionalString(z.string().min(1)),

  UPSTASH_REDIS_REST_URL: optionalString(z.string().url()),
  UPSTASH_REDIS_REST_TOKEN: optionalString(z.string().min(1)),

  // Google OAuth (optional — the Google sign-in button renders only when set).
  GOOGLE_CLIENT_ID: optionalString(z.string().min(1)),
  GOOGLE_CLIENT_SECRET: optionalString(z.string().min(1)),

  // OTP verification emails (optional — without a key, codes are logged to the
  // server console so the flow remains testable in local dev).
  RESEND_API_KEY: optionalString(z.string().min(1)),
  EMAIL_FROM: optionalString(z.string().min(1)),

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
