import type { AnalyticsSummary } from "@/types";
import { CATEGORY_LABELS } from "@/lib/validations/feedback.schema";

/** Four KPI cards: total, today, average rating, most common category. */
export function KpiCards({ summary }: { summary: AnalyticsSummary }) {
  const cards = [
    { label: "Total Feedback", value: summary.totalFeedback },
    { label: "Submitted Today", value: summary.todayFeedback },
    {
      label: "Average Rating",
      value: summary.averageRating != null ? summary.averageRating : "—",
    },
    {
      label: "Most Common Category",
      value: summary.mostCommonCategory
        ? (CATEGORY_LABELS[
            summary.mostCommonCategory as keyof typeof CATEGORY_LABELS
          ] ?? summary.mostCommonCategory)
        : "—",
    },
  ];

  return (
    <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
      {cards.map((c) => (
        <div key={c.label} className="rounded-lg border p-4">
          <p className="text-sm text-gray-500">{c.label}</p>
          <p className="mt-2 text-2xl font-semibold">{c.value}</p>
        </div>
      ))}
    </div>
  );
}
