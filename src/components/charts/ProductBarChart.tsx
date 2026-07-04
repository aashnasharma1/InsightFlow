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
        <BarChart data={chartData}>
          <CartesianGrid strokeDasharray="3 3" vertical={false} />
          <XAxis dataKey="name" tick={{ fontSize: 12 }} interval={0} />
          <YAxis allowDecimals={false} />
          <Tooltip />
          <Bar dataKey="count" fill="#4e79a7" radius={[4, 4, 0, 0]} />
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}
