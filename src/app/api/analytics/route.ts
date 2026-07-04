import { auth } from "@/lib/auth";
import { ok, fail } from "@/lib/api-response";
import { logger } from "@/lib/logger";
import { getSummary } from "@/lib/services/analytics.service";

/** GET /api/analytics — admin-only dashboard summary. */
export async function GET(req: Request) {
  const session = await auth();
  if (!session) return fail("Unauthorized", 401);
  if (session.user.role !== "ADMIN") return fail("Forbidden", 403);

  try {
    const { searchParams } = new URL(req.url);
    const summary = await getSummary({
      product: searchParams.get("product") ?? undefined,
      dateFrom: searchParams.get("dateFrom")
        ? new Date(searchParams.get("dateFrom")!)
        : undefined,
      dateTo: searchParams.get("dateTo")
        ? new Date(searchParams.get("dateTo")!)
        : undefined,
    });
    return ok(summary);
  } catch (err) {
    logger.error({ err }, "GET /api/analytics failed");
    return fail("Failed to load analytics.", 500);
  }
}
