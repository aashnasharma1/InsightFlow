import { z } from "zod";

import { auth } from "@/lib/auth";
import { ok, fail } from "@/lib/api-response";
import { logger } from "@/lib/logger";
import { verifyOtp } from "@/lib/services/otp.service";

const bodySchema = z.object({
  code: z.string().regex(/^\d{6}$/, "Enter the 6-digit code"),
});

/** POST /api/auth/verify-email — confirm the OTP for the signed-in user. */
export async function POST(req: Request) {
  const session = await auth();
  if (!session) return fail("Unauthorized", 401);
  if (session.user.id === "admin") return fail("Admin does not need verification", 400);

  try {
    const parsed = bodySchema.safeParse(await req.json());
    if (!parsed.success) {
      return fail("Validation failed", 422, parsed.error.flatten());
    }

    const result = await verifyOtp(session.user.id, parsed.data.code);

    switch (result) {
      case "verified":
      case "already_verified":
        return ok({ verified: true });
      case "expired":
        return fail("That code has expired. Request a new one.", 400);
      case "locked":
        return fail("Too many wrong attempts. Request a new code.", 429);
      case "no_otp":
        return fail("No active code. Request a new one.", 400);
      default:
        return fail("Incorrect code. Please try again.", 400);
    }
  } catch (err) {
    logger.error({ err }, "POST /api/auth/verify-email failed");
    return fail("Something went wrong. Please try again.", 500);
  }
}
