"use client";

import {
  PieChart,
  Pie,
  Cell,
  Tooltip,
  ResponsiveContainer,
  Legend,
} from "recharts";

import { CATEGORY_LABELS } from "@/lib/validations/feedback.schema";
import type { AnalyticsSummary } from "@/types";

// Categorical palette — colorblind-safe, distinguishable in light + dark.
const COLORS = ["#4e79a7", "#f28e2b", "#e15759", "#76b7b2", "#59a14f", "#edc948"];

export function CategoryPieChart({
  data,
}: {
  data: AnalyticsSummary["categoryDistribution"];
}) {
  const chartData = data.map((d) => ({
    name:
      CATEGORY_LABELS[d.key as keyof typeof CATEGORY_LABELS] ?? d.key,
    value: d.count,
  }));

  return (
    <div className="h-72 w-full">
      <ResponsiveContainer>
        <PieChart>
          <Pie data={chartData} dataKey="value" nameKey="name" outerRadius={90}>
            {chartData.map((_, i) => (
              <Cell key={i} fill={COLORS[i % COLORS.length]} />
            ))}
          </Pie>
          <Tooltip />
          <Legend />
        </PieChart>
      </ResponsiveContainer>
    </div>
  );
}
