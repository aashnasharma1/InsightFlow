"use client";

import {
  PieChart,
  Pie,
  Cell,
  Tooltip,
  ResponsiveContainer,
  Legend,
} from "recharts";

import { CATEGORY_LABELS, CATEGORIES } from "@/lib/validations/feedback.schema";
import type { AnalyticsSummary } from "@/types";

/**
 * Category identity → categorical palette, hues assigned in FIXED slot order
 * keyed to the enum (never cycled by rank), so a category keeps its color no
 * matter how the data is filtered or sorted. Values come from CSS vars defined
 * in globals.css (validated for light + dark surfaces).
 */
const SLOT_BY_CATEGORY: Record<string, string> = Object.fromEntries(
  CATEGORIES.map((c, i) => [c, `var(--series-${i + 1})`]),
);

const TOOLTIP_STYLE = {
  backgroundColor: "var(--chart-surface)",
  border: "1px solid var(--chart-grid)",
  borderRadius: 8,
  color: "var(--chart-ink)",
  fontSize: 12,
};

export function CategoryPieChart({
  data,
}: {
  data: AnalyticsSummary["categoryDistribution"];
}) {
  const chartData = data.map((d) => ({
    name: CATEGORY_LABELS[d.key as keyof typeof CATEGORY_LABELS] ?? d.key,
    key: d.key,
    value: d.count,
  }));

  return (
    <div className="h-72 w-full">
      <ResponsiveContainer>
        <PieChart>
          <Pie
            data={chartData}
            dataKey="value"
            nameKey="name"
            innerRadius={55}
            outerRadius={90}
            paddingAngle={1}
            stroke="var(--chart-surface)"
            strokeWidth={2}
          >
            {chartData.map((d) => (
              <Cell key={d.key} fill={SLOT_BY_CATEGORY[d.key] ?? "var(--series-1)"} />
            ))}
          </Pie>
          <Tooltip contentStyle={TOOLTIP_STYLE} itemStyle={{ color: "var(--chart-ink)" }} />
          <Legend
            iconType="circle"
            iconSize={8}
            wrapperStyle={{ fontSize: 12, color: "var(--chart-muted)" }}
          />
        </PieChart>
      </ResponsiveContainer>
    </div>
  );
}
