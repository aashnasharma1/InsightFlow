import { auth } from "@/lib/auth";
import { ok, fail } from "@/lib/api-response";
import { logger } from "@/lib/logger";
import { updateStatusSchema } from "@/lib/validations/feedback.schema";
import { updateFeedbackStatus } from "@/lib/services/feedback.service";

/**
 * PATCH /api/feedback/:id — admin-only feedback status update
 * (NEW | REVIEWED | RESOLVED).
 */
export async function PATCH(
  req: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  const session = await auth();
  if (!session) return fail("Unauthorized", 401);
  if (session.user.role !== "ADMIN") return fail("Forbidden", 403);

  try {
    const { id } = await params;
    const json = await req.json();
    const parsed = updateStatusSchema.safeParse(json);
    if (!parsed.success) {
      return fail("Validation failed", 422, parsed.error.flatten());
    }

    const updated = await updateFeedbackStatus(id, parsed.data);
    return ok({ id: updated.id, status: updated.status });
  } catch (err) {
    logger.error({ err }, "PATCH /api/feedback/[id] failed");
    return fail("Failed to update feedback.", 500);
  }
}
