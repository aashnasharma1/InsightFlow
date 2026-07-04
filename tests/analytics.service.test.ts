import { describe, it, expect, vi, beforeEach } from "vitest";

vi.mock("@/lib/prisma", () => ({
  prisma: {
    feedback: {
      count: vi.fn(),
      aggregate: vi.fn(),
      groupBy: vi.fn(),
      findMany: vi.fn(),
    },
  },
}));

import { prisma } from "@/lib/prisma";
import { getDailyTrend } from "@/lib/services/analytics.service";

beforeEach(() => vi.clearAllMocks());

describe("getDailyTrend", () => {
  it("zero-fills every day in the window", async () => {
    (prisma.feedback.findMany as ReturnType<typeof vi.fn>).mockResolvedValue([
      { createdAt: new Date() },
    ]);

    const trend = await getDailyTrend(14);

    expect(trend).toHaveLength(14);
    // Every entry has a date + numeric count; today's bucket counts the one row.
    expect(trend.every((t) => typeof t.count === "number")).toBe(true);
    expect(trend[trend.length - 1].count).toBe(1);
  });
});
