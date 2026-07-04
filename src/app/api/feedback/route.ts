import { headers } from "next/headers";

import { auth } from "@/lib/auth";
import { ok, fail } from "@/lib/api-response";
import { logger } from "@/lib/logger";
import { ratelimit } from "@/lib/rate-limit";
import { feedbackSchema } from "@/lib/validations/feedback.schema";
import {
  createFeedback,
  listFeedback,
} from "@/lib/services/feedback.service";
import { isEmailVerified } from "@/lib/services/otp.service";

/**
 * POST /api/feedback — authenticated users submit feedback (rate-limited).
 * GET  /api/feedback — ADMIN only, paginated + filterable list.
 */

export async function POST(req: Request) {
  const session = await auth();
  if (!session) return fail("Unauthorized", 401);
  if (!(await isEmailVerified(session.user.id))) {
    return fail("Please verify your email before submitting feedback.", 403);
  }

  try {
    // Rate limit by client IP (skipped if Upstash isn't configured).
    if (ratelimit) {
      const hdrs = await headers();
      const ip =
        hdrs.get("x-forwarded-for")?.split(",")[0]?.trim() ?? "unknown";
      const { success } = await ratelimit.limit(ip);
      if (!success) {
        return fail("Too many requests. Please try again shortly.", 429);
      }
    }

    const json = await req.json();
    const parsed = feedbackSchema.safeParse(json);
    if (!parsed.success) {
      return fail("Validation failed", 422, parsed.error.flatten());
    }

    const feedbackInput = {
      ...parsed.data,
      name: parsed.data.isAnonymous
        ? "Anonymous User"
        : (session.user.name ?? session.user.email ?? parsed.data.name),
      email: parsed.data.isAnonymous
        ? ""
        : (session.user.email ?? parsed.data.email),
    };

    // Link the submission to the account (the env-var admin has no DB row).
    const userId = session.user.id !== "admin" ? session.user.id : undefined;
    const feedback = await createFeedback(feedbackInput, userId);
    return ok({ id: feedback.id }, { status: 201 });
  } catch (err) {
    logger.error({ err }, "POST /api/feedback failed");
    return fail("Something went wrong. Please try again.", 500);
  }
}

export async function GET(req: Request) {
  const session = await auth();
  if (!session) return fail("Unauthorized", 401);
  if (session.user.role !== "ADMIN") return fail("Forbidden", 403);

  try {
    const { searchParams } = new URL(req.url);
    const num = (v: string | null) => (v ? Number(v) : undefined);

    const result = await listFeedback({
      page: num(searchParams.get("page")),
      limit: num(searchParams.get("limit")),
      category: searchParams.get("category") ?? undefined,
      product: searchParams.get("product") ?? undefined,
      status: searchParams.get("status") ?? undefined,
      rating: num(searchParams.get("rating")),
      search: searchParams.get("search") ?? undefined,
      dateFrom: searchParams.get("dateFrom")
        ? new Date(searchParams.get("dateFrom")!)
        : undefined,
      dateTo: searchParams.get("dateTo")
        ? new Date(searchParams.get("dateTo")!)
        : undefined,
    });

    return ok(result);
  } catch (err) {
    logger.error({ err }, "GET /api/feedback failed");
    return fail("Failed to load feedback.", 500);
  }
}
