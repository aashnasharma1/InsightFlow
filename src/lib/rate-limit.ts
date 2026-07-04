import { Ratelimit } from "@upstash/ratelimit";
import { Redis } from "@upstash/redis";

import { env } from "@/lib/env";

/**
 * Upstash Redis sliding-window rate limiter for POST /api/feedback: 10 req/min
 * per IP. In-memory limiters are unreliable on Vercel serverless (each cold
 * instance resets its counter), so we use Upstash. See DECISIONS.md.
 *
 * Null when Upstash env vars are absent (e.g. local dev) — callers should treat
 * a null limiter as "rate limiting disabled".
 */
export const ratelimit =
  env.UPSTASH_REDIS_REST_URL && env.UPSTASH_REDIS_REST_TOKEN
    ? new Ratelimit({
        redis: new Redis({
          url: env.UPSTASH_REDIS_REST_URL,
          token: env.UPSTASH_REDIS_REST_TOKEN,
        }),
        limiter: Ratelimit.slidingWindow(10, "60 s"),
        analytics: true,
        prefix: "ratelimit:feedback",
      })
    : null;
