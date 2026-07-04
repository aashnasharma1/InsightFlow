import { startOfDay, subDays, format } from "date-fns";
import type { Prisma } from "@prisma/client";

import { prisma } from "@/lib/prisma";

/**
 * Analytics aggregations for the dashboard. Returns the shape consumed by
 * GET /api/analytics and the KPI cards / charts.
 */

export interface AnalyticsSummary {
  totalFeedback: number;
  todayFeedback: number;
  averageRating: number | null;
  averageRatingChange: number | null;
  mostCommonCategory: string | null;
  categoryDistribution: { key: string; count: number }[];
  productDistribution: { key: string; count: number }[];
  dailyTrend: { date: string; count: number }[];
}

export interface AnalyticsFilters {
  product?: string;
  dateFrom?: Date;
  dateTo?: Date;
}

function buildWhere(filters: AnalyticsFilters = {}): Prisma.FeedbackWhereInput {
  return {
    ...(filters.product ? { product: filters.product as never } : {}),
    ...(filters.dateFrom || filters.dateTo
      ? {
          createdAt: {
            ...(filters.dateFrom ? { gte: filters.dateFrom } : {}),
            ...(filters.dateTo ? { lte: filters.dateTo } : {}),
          },
        }
      : {}),
  };
}

function previousPeriod(filters: AnalyticsFilters): AnalyticsFilters | null {
  if (!filters.dateFrom || !filters.dateTo) return null;

  const duration = filters.dateTo.getTime() - filters.dateFrom.getTime();
  const previousTo = new Date(filters.dateFrom.getTime() - 1);
  const previousFrom = new Date(previousTo.getTime() - duration);

  return {
    product: filters.product,
    dateFrom: previousFrom,
    dateTo: previousTo,
  };
}

export async function getSummary(
  filters: AnalyticsFilters = {},
): Promise<AnalyticsSummary> {
  const todayStart = startOfDay(new Date());
  const where = buildWhere(filters);
  const previous = previousPeriod(filters);
  const previousWhere = previous ? buildWhere(previous) : null;

  const [
    totalFeedback,
    todayFeedback,
    ratingAgg,
    previousRatingAgg,
    categoryGroups,
    productGroups,
  ] = await Promise.all([
    prisma.feedback.count({ where }),
    prisma.feedback.count({
      where: { ...where, createdAt: { gte: todayStart } },
    }),
    // Average rating over non-null ratings only.
    prisma.feedback.aggregate({
      _avg: { rating: true },
      where: { ...where, rating: { not: null } },
    }),
    previousWhere
      ? prisma.feedback.aggregate({
          _avg: { rating: true },
          where: { ...previousWhere, rating: { not: null } },
        })
      : Promise.resolve({ _avg: { rating: null } }),
    prisma.feedback.groupBy({
      by: ["category"],
      where,
      _count: { _all: true },
    }),
    prisma.feedback.groupBy({
      by: ["product"],
      where,
      _count: { _all: true },
    }),
  ]);

  const categoryDistribution = categoryGroups
    .map((g) => ({ key: g.category as string, count: g._count._all }))
    .sort((a, b) => b.count - a.count);

  const productDistribution = productGroups
    .map((g) => ({ key: g.product as string, count: g._count._all }))
    .sort((a, b) => b.count - a.count);

  const averageRating = ratingAgg._avg.rating
    ? Number(ratingAgg._avg.rating.toFixed(1))
    : null;
  const previousAverageRating = previousRatingAgg._avg.rating
    ? Number(previousRatingAgg._avg.rating.toFixed(1))
    : null;

  return {
    totalFeedback,
    todayFeedback,
    averageRating,
    averageRatingChange:
      averageRating != null && previousAverageRating != null
        ? Number((averageRating - previousAverageRating).toFixed(1))
        : null,
    mostCommonCategory: categoryDistribution[0]?.key ?? null,
    categoryDistribution,
    productDistribution,
    dailyTrend: await getDailyTrend(14, filters),
  };
}

/**
 * Feedback count per day over the last 14 days, zero-filled so days with no
 * feedback still appear on the trend line. Optional/time-permitting feature.
 */
export async function getDailyTrend(
  days = 14,
  filters: AnalyticsFilters = {},
): Promise<{ date: string; count: number }[]> {
  const since = startOfDay(subDays(new Date(), days - 1));

  const rows = await prisma.feedback.findMany({
    where: {
      ...buildWhere(filters),
      createdAt: {
        gte: filters.dateFrom && filters.dateFrom > since ? filters.dateFrom : since,
        ...(filters.dateTo ? { lte: filters.dateTo } : {}),
      },
    },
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
