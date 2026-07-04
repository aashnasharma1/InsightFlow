import {
  InboxStackIcon,
  CalendarDaysIcon,
  StarIcon,
  TagIcon,
} from "@heroicons/react/24/outline";

import type { AnalyticsSummary } from "@/types";
import { CATEGORY_LABELS } from "@/lib/validations/feedback.schema";

/**
 * Four stat tiles: total, today, average rating, most common category.
 * Values wear text ink (never a series color); the icon chip carries the accent.
 */
export function KpiCards({ summary }: { summary: AnalyticsSummary }) {
  const cards = [
    {
      label: "Total Feedback",
      value: summary.totalFeedback,
      icon: InboxStackIcon,
    },
    {
      label: "Submitted Today",
      value: summary.todayFeedback,
      icon: CalendarDaysIcon,
    },
    {
      label: "Average Rating",
      value: summary.averageRating != null ? `${summary.averageRating} / 5` : "—",
      icon: StarIcon,
    },
    {
      label: "Most Common Category",
      value: summary.mostCommonCategory
        ? (CATEGORY_LABELS[
            summary.mostCommonCategory as keyof typeof CATEGORY_LABELS
          ] ?? summary.mostCommonCategory)
        : "—",
      icon: TagIcon,
    },
  ];

  return (
    <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
      {cards.map((c) => (
        <div
          key={c.label}
          className="flex items-start gap-4 rounded-xl bg-white p-5 shadow-sm ring-1 ring-gray-900/5 dark:bg-white/5 dark:ring-white/10"
        >
          <span className="flex size-10 shrink-0 items-center justify-center rounded-lg bg-indigo-50 dark:bg-indigo-500/10">
            <c.icon className="size-5 text-indigo-600 dark:text-indigo-400" />
          </span>
          <div className="min-w-0">
            <p className="truncate text-sm text-gray-500 dark:text-gray-400">
              {c.label}
            </p>
            <p className="mt-1 truncate text-2xl font-semibold tracking-tight text-gray-900 dark:text-white">
              {c.value}
            </p>
          </div>
        </div>
      ))}
    </div>
  );
}
