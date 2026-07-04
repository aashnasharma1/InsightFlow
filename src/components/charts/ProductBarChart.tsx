"use client";

import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
  CartesianGrid,
} from "recharts";

import { PRODUCT_LABELS } from "@/lib/validations/feedback.schema";
import type { AnalyticsSummary } from "@/types";

/** Single measure (count) → one hue (series slot 1); axes/grid stay recessive. */
export function ProductBarChart({
  data,
}: {
  data: AnalyticsSummary["productDistribution"];
}) {
  const chartData = data.map((d) => ({
    name: PRODUCT_LABELS[d.key as keyof typeof PRODUCT_LABELS] ?? d.key,
    count: d.count,
  }));

  return (
    <div className="h-72 w-full">
      <ResponsiveContainer>
        <BarChart data={chartData} barCategoryGap="28%">
          <CartesianGrid stroke="var(--chart-grid)" vertical={false} />
          <XAxis
            dataKey="name"
            tick={{ fontSize: 11, fill: "var(--chart-muted)" }}
            interval={0}
            axisLine={{ stroke: "var(--chart-axis)" }}
            tickLine={false}
          />
          <YAxis
            allowDecimals={false}
            tick={{ fontSize: 11, fill: "var(--chart-muted)" }}
            axisLine={false}
            tickLine={false}
            width={32}
          />
          <Tooltip
            cursor={{ fill: "var(--chart-grid)", opacity: 0.35 }}
            contentStyle={{
              backgroundColor: "var(--chart-surface)",
              border: "1px solid var(--chart-grid)",
              borderRadius: 8,
              color: "var(--chart-ink)",
              fontSize: 12,
            }}
            itemStyle={{ color: "var(--chart-ink)" }}
          />
          <Bar dataKey="count" fill="var(--series-1)" radius={[4, 4, 0, 0]} maxBarSize={48} />
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}
