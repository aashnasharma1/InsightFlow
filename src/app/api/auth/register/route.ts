import bcrypt from "bcryptjs";
import { headers } from "next/headers";

import { prisma } from "@/lib/prisma";
import { ok, fail } from "@/lib/api-response";
import { logger } from "@/lib/logger";
import { ratelimit } from "@/lib/rate-limit";
import { registerSchema } from "@/lib/validations/auth.schema";
import { issueOtp } from "@/lib/services/otp.service";

/**
 * POST /api/auth/register — public account creation for feedback submitters.
 * Rate-limited alongside the feedback endpoint to deter bulk signups.
 */
export async function POST(req: Request) {
  try {
    if (ratelimit) {
      const hdrs = await headers();
      const ip = hdrs.get("x-forwarded-for")?.split(",")[0]?.trim() ?? "unknown";
      const { success } = await ratelimit.limit(`register:${ip}`);
      if (!success) {
        return fail("Too many requests. Please try again shortly.", 429);
      }
    }

    const json = await req.json();
    const parsed = registerSchema.safeParse(json);
    if (!parsed.success) {
      return fail("Validation failed", 422, parsed.error.flatten());
    }

    const { name, email, password } = parsed.data;

    const existing = await prisma.user.findUnique({ where: { email } });
    if (existing) {
      return fail("An account with this email already exists.", 409);
    }

    const user = await prisma.user.create({
      data: {
        name,
        email,
        passwordHash: await bcrypt.hash(password, 10),
      },
    });

    // Send the email-verification OTP. Account creation still succeeds if the
    // send fails — the user can hit "resend" from /verify-email.
    try {
      await issueOtp(user.id);
    } catch (err) {
      logger.error({ err }, "OTP send failed during registration");
    }

    return ok({ id: user.id }, { status: 201 });
  } catch (err) {
    logger.error({ err }, "POST /api/auth/register failed");
    return fail("Something went wrong. Please try again.", 500);
  }
}
