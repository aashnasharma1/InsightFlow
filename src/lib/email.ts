import { env } from "@/lib/env";
import { logger } from "@/lib/logger";

/**
 * Email transport. Uses Resend's HTTPS API when RESEND_API_KEY is set (no SDK
 * dependency needed — it's a single POST). Without a key (local dev), the
 * message is logged instead so the flow stays testable end-to-end; the server
 * log clearly marks that no real email went out.
 */
export async function sendVerificationEmail(
  to: string,
  code: string,
): Promise<void> {
  const subject = "Your Acowale Feedback verification code";
  const html = `
    <div style="font-family:system-ui,-apple-system,sans-serif;max-width:480px;margin:0 auto">
      <h2 style="color:#111">Verify your email</h2>
      <p style="color:#444">Use this code to verify your Acowale Feedback account. It expires in 10 minutes.</p>
      <p style="font-size:32px;font-weight:700;letter-spacing:8px;color:#4f46e5">${code}</p>
      <p style="color:#888;font-size:13px">If you didn't create an account, you can ignore this email.</p>
    </div>`;

  if (!env.RESEND_API_KEY) {
    logger.warn(
      { to, code },
      "RESEND_API_KEY not set — OTP logged instead of emailed (dev fallback)",
    );
    return;
  }

  const res = await fetch("https://api.resend.com/emails", {
    method: "POST",
    headers: {
      Authorization: `Bearer ${env.RESEND_API_KEY}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      from: env.EMAIL_FROM ?? "Acowale Feedback <onboarding@resend.dev>",
      to,
      subject,
      html,
    }),
  });

  if (!res.ok) {
    const body = await res.text().catch(() => "");
    logger.error({ status: res.status, body }, "Failed to send OTP email");
    throw new Error("Failed to send verification email");
  }
}
