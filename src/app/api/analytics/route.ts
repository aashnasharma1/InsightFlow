import { auth } from "@/lib/auth";
import { ok, fail } from "@/lib/api-response";
import { logger } from "@/lib/logger";
import { getSummary } from "@/lib/services/analytics.service";

/** GET /api/analytics — admin-only dashboard summary. */
export async function GET() {
  const session = await auth();
  if (!session) return fail("Unauthorized", 401);
  if (session.user.role !== "ADMIN") return fail("Forbidden", 403);

  try {
    const summary = await getSummary();
    return ok(summary);
  } catch (err) {
    logger.error({ err }, "GET /api/analytics failed");
    return fail("Failed to load analytics.", 500);
  }
}
