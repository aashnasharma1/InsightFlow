import { headers } from "next/headers";

import { auth } from "@/lib/auth";
import { ok, fail } from "@/lib/api-response";
import { logger } from "@/lib/logger";
import { ratelimit } from "@/lib/rate-limit";
import { issueOtp } from "@/lib/services/otp.service";

/**
 * POST /api/auth/resend-otp — issue a fresh code for the signed-in user.
 * Per-user 60s cooldown (in the service) + per-IP rate limit (here).
 */
export async function POST() {
  const session = await auth();
  if (!session) return fail("Unauthorized", 401);
  if (session.user.id === "admin") return fail("Admin does not need verification", 400);

  try {
    if (ratelimit) {
      const hdrs = await headers();
      const ip = hdrs.get("x-forwarded-for")?.split(",")[0]?.trim() ?? "unknown";
      const { success } = await ratelimit.limit(`otp:${ip}`);
      if (!success) return fail("Too many requests. Please try again shortly.", 429);
    }

    const result = await issueOtp(session.user.id);
    if (!result.ok) {
      if (result.reason === "already_verified") return ok({ verified: true });
      return fail(
        `Please wait ${result.retryAfterSeconds}s before requesting another code.`,
        429,
      );
    }

    return ok({ sent: true });
  } catch (err) {
    logger.error({ err }, "POST /api/auth/resend-otp failed");
    return fail("Could not send the code. Please try again.", 500);
  }
}
