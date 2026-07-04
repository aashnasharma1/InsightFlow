import crypto from "node:crypto";
import bcrypt from "bcryptjs";

import { prisma } from "@/lib/prisma";
import { sendVerificationEmail } from "@/lib/email";

/**
 * OTP email verification. Codes are 6 digits, stored only as a bcrypt hash,
 * expire after 10 minutes, and lock after 5 wrong guesses (a resend issues a
 * fresh code and resets the counter). Resends are cooled down to 1/minute per
 * user on top of the IP rate limit applied at the route layer.
 */
const OTP_TTL_MS = 10 * 60 * 1000;
const RESEND_COOLDOWN_MS = 60 * 1000;
const MAX_ATTEMPTS = 5;

export type IssueResult =
  | { ok: true }
  | { ok: false; reason: "cooldown"; retryAfterSeconds: number }
  | { ok: false; reason: "already_verified" };

export async function issueOtp(userId: string): Promise<IssueResult> {
  const user = await prisma.user.findUniqueOrThrow({ where: { id: userId } });
  if (user.emailVerified) return { ok: false, reason: "already_verified" };

  // Derive last-sent time from the stored expiry to avoid an extra column.
  if (user.otpExpiresAt) {
    const sentAt = user.otpExpiresAt.getTime() - OTP_TTL_MS;
    const elapsed = Date.now() - sentAt;
    if (elapsed < RESEND_COOLDOWN_MS) {
      return {
        ok: false,
        reason: "cooldown",
        retryAfterSeconds: Math.ceil((RESEND_COOLDOWN_MS - elapsed) / 1000),
      };
    }
  }

  const code = crypto.randomInt(100000, 1000000).toString();

  await prisma.user.update({
    where: { id: userId },
    data: {
      otpHash: await bcrypt.hash(code, 10),
      otpExpiresAt: new Date(Date.now() + OTP_TTL_MS),
      otpAttempts: 0,
    },
  });

  // Send after persisting so a failed send can be retried via "resend".
  await sendVerificationEmail(user.email, code);
  return { ok: true };
}

export type VerifyResult =
  | "verified"
  | "already_verified"
  | "invalid"
  | "expired"
  | "locked"
  | "no_otp";

export async function verifyOtp(
  userId: string,
  code: string,
): Promise<VerifyResult> {
  const user = await prisma.user.findUniqueOrThrow({ where: { id: userId } });

  if (user.emailVerified) return "already_verified";
  if (!user.otpHash || !user.otpExpiresAt) return "no_otp";
  if (user.otpExpiresAt.getTime() < Date.now()) return "expired";
  if (user.otpAttempts >= MAX_ATTEMPTS) return "locked";

  const valid = await bcrypt.compare(code, user.otpHash);
  if (!valid) {
    await prisma.user.update({
      where: { id: userId },
      data: { otpAttempts: { increment: 1 } },
    });
    return user.otpAttempts + 1 >= MAX_ATTEMPTS ? "locked" : "invalid";
  }

  await prisma.user.update({
    where: { id: userId },
    data: {
      emailVerified: new Date(),
      otpHash: null,
      otpExpiresAt: null,
      otpAttempts: 0,
    },
  });
  return "verified";
}

/** True when the user may submit feedback (env-admin is exempt from OTP). */
export async function isEmailVerified(userId: string): Promise<boolean> {
  if (userId === "admin") return true;
  const user = await prisma.user.findUnique({
    where: { id: userId },
    select: { emailVerified: true },
  });
  return Boolean(user?.emailVerified);
}
