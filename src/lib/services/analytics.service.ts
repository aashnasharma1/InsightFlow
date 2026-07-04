import { startOfDay, subDays, format } from "date-fns";

import { prisma } from "@/lib/prisma";

/**
 * Analytics aggregations for the dashboard. Returns the shape consumed by
 * GET /api/analytics and the KPI cards / charts.
 */

export interface AnalyticsSummary {
  totalFeedback: number;
  todayFeedback: number;
  averageRating: number | null;
  mostCommonCategory: string | null;
  categoryDistribution: { key: string; count: number }[];
  productDistribution: { key: string; count: number }[];
  dailyTrend: { date: string; count: number }[];
}

export async function getSummary(): Promise<AnalyticsSummary> {
  const todayStart = startOfDay(new Date());

  const [
    totalFeedback,
    todayFeedback,
    ratingAgg,
    categoryGroups,
    productGroups,
  ] = await Promise.all([
    prisma.feedback.count(),
    prisma.feedback.count({ where: { createdAt: { gte: todayStart } } }),
    // Average rating over non-null ratings only.
    prisma.feedback.aggregate({
      _avg: { rating: true },
      where: { rating: { not: null } },
    }),
    prisma.feedback.groupBy({
      by: ["category"],
      _count: { _all: true },
    }),
    prisma.feedback.groupBy({
      by: ["product"],
      _count: { _all: true },
    }),
  ]);

  const categoryDistribution = categoryGroups
    .map((g) => ({ key: g.category as string, count: g._count._all }))
    .sort((a, b) => b.count - a.count);

  const productDistribution = productGroups
    .map((g) => ({ key: g.product as string, count: g._count._all }))
    .sort((a, b) => b.count - a.count);

  return {
    totalFeedback,
    todayFeedback,
    averageRating: ratingAgg._avg.rating
      ? Number(ratingAgg._avg.rating.toFixed(1))
      : null,
    mostCommonCategory: categoryDistribution[0]?.key ?? null,
    categoryDistribution,
    productDistribution,
    dailyTrend: await getDailyTrend(),
  };
}

/**
 * Feedback count per day over the last 14 days, zero-filled so days with no
 * feedback still appear on the trend line. Optional/time-permitting feature.
 */
export async function getDailyTrend(
  days = 14,
): Promise<{ date: string; count: number }[]> {
  const since = startOfDay(subDays(new Date(), days - 1));

  const rows = await prisma.feedback.findMany({
    where: { createdAt: { gte: since } },
    select: { createdAt: true },
  });

  const counts = new Map<string, number>();
  for (let i = 0; i < days; i++) {
    counts.set(format(subDays(new Date(), days - 1 - i), "yyyy-MM-dd"), 0);
  }
  for (const row of rows) {
    const key = format(row.createdAt, "yyyy-MM-dd");
    if (counts.has(key)) counts.set(key, (counts.get(key) ?? 0) + 1);
  }

  return Array.from(counts, ([date, count]) => ({ date, count }));
}
