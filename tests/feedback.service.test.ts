import { describe, it, expect, vi, beforeEach } from "vitest";

// Mock the Prisma client so these tests run without a database.
vi.mock("@/lib/prisma", () => ({
  prisma: {
    feedback: {
      create: vi.fn(),
      findMany: vi.fn(),
      count: vi.fn(),
      update: vi.fn(),
    },
  },
}));

import { prisma } from "@/lib/prisma";
import {
  createFeedback,
  listFeedback,
} from "@/lib/services/feedback.service";
import type { FeedbackInput } from "@/lib/validations/feedback.schema";

const base: FeedbackInput = {
  isAnonymous: false,
  product: "WEBSITE",
  category: "BUG_REPORT",
  rating: 4,
  subject: "Login issue",
  message: "Login button not working.",
};

beforeEach(() => vi.clearAllMocks());

describe("createFeedback", () => {
  it("normalizes empty contact fields to null", async () => {
    (prisma.feedback.create as ReturnType<typeof vi.fn>).mockResolvedValue({
      id: "1",
    });

    await createFeedback({ ...base, name: "", email: "" });

    expect(prisma.feedback.create).toHaveBeenCalledWith({
      data: expect.objectContaining({ name: null, email: null }),
    });
  });

  it("persists the rating and keeps isAnonymous out of the row", async () => {
    (prisma.feedback.create as ReturnType<typeof vi.fn>).mockResolvedValue({
      id: "1",
    });

    await createFeedback(base);

    const { data } = (prisma.feedback.create as ReturnType<typeof vi.fn>).mock
      .calls[0][0];
    expect(data.rating).toBe(4);
    expect("isAnonymous" in data).toBe(false);
  });
});

describe("listFeedback", () => {
  it("clamps page to >= 1 and builds a search OR clause", async () => {
    (prisma.feedback.findMany as ReturnType<typeof vi.fn>).mockResolvedValue([]);
    (prisma.feedback.count as ReturnType<typeof vi.fn>).mockResolvedValue(0);

    await listFeedback({ page: 0, search: "login" });

    const args = (prisma.feedback.findMany as ReturnType<typeof vi.fn>).mock
      .calls[0][0];
    expect(args.skip).toBe(0); // page clamped to 1 -> skip (1-1)*limit
    expect(args.where.OR).toHaveLength(4);
  });
});
