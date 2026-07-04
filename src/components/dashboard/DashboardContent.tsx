"use client";

import { useEffect, useMemo, useState } from "react";

import { KpiCards } from "@/components/dashboard/KpiCards";
import { FeedbackTableSection } from "@/components/dashboard/FeedbackTableSection";
import { CategoryPieChart } from "@/components/charts/CategoryPieChart";
import { ProductBarChart } from "@/components/charts/ProductBarChart";
import { DailyTrendChart } from "@/components/charts/DailyTrendChart";
import type { AnalyticsSummary } from "@/types";
import {
  PRODUCTS,
  PRODUCT_LABELS,
} from "@/lib/validations/feedback.schema";

type DashboardFilters = {
  product?: string;
  dateFrom?: string;
  dateTo?: string;
};

const PRESETS = [
  { label: "7 days", days: 7 },
  { label: "30 days", days: 30 },
  { label: "90 days", days: 90 },
] as const;

export function DashboardContent({
  initialSummary,
}: {
  initialSummary: AnalyticsSummary;
}) {
  const [summary, setSummary] = useState(initialSummary);
  const [filters, setFilters] = useState<DashboardFilters>({});
  const [loading, setLoading] = useState(false);

  const query = useMemo(() => {
    const params = new URLSearchParams();
    if (filters.product) params.set("product", filters.product);
    if (filters.dateFrom) params.set("dateFrom", filters.dateFrom);
    if (filters.dateTo) params.set("dateTo", filters.dateTo);
    return params.toString();
  }, [filters]);

  useEffect(() => {
    let cancelled = false;

    async function loadSummary() {
      setLoading(true);
      const res = await fetch(`/api/analytics${query ? `?${query}` : ""}`);
      if (!res.ok) {
        setLoading(false);
        return;
      }
      const body = await res.json();
      if (!cancelled) {
        setSummary(body.data);
        setLoading(false);
      }
    }

    loadSummary();
    return () => {
      cancelled = true;
    };
  }, [query]);

  function setPreset(days: number) {
    const to = new Date();
    const from = new Date();
    from.setDate(to.getDate() - days + 1);
    setFilters((current) => ({
      ...current,
      dateFrom: toDateInputValue(from),
      dateTo: toDateInputValue(to),
    }));
  }

  return (
    <div className="space-y-8">
      <section className="rounded-xl bg-white p-4 shadow-sm ring-1 ring-gray-900/5 dark:bg-white/5 dark:ring-white/10">
        <div className="grid gap-3 md:grid-cols-[1fr_auto] md:items-end">
          <div>
            <h2 className="text-sm font-semibold text-gray-900 dark:text-white">
              Dashboard filters
            </h2>
            <div className="mt-3 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
              <select
                className="input"
                aria-label="Filter dashboard by product"
                value={filters.product ?? ""}
                onChange={(e) =>
                  setFilters((current) => ({
                    ...current,
                    product: e.target.value || undefined,
                  }))
                }
              >
                <option value="">All products</option>
                {PRODUCTS.map((p) => (
                  <option key={p} value={p}>
                    {PRODUCT_LABELS[p]}
                  </option>
                ))}
              </select>
              <input
                className="input"
                type="date"
                aria-label="Dashboard from date"
                value={filters.dateFrom ?? ""}
                onChange={(e) =>
                  setFilters((current) => ({
                    ...current,
                    dateFrom: e.target.value || undefined,
                  }))
                }
              />
              <input
                className="input"
                type="date"
                aria-label="Dashboard to date"
                value={filters.dateTo ?? ""}
                onChange={(e) =>
                  setFilters((current) => ({
                    ...current,
                    dateTo: e.target.value || undefined,
                  }))
                }
              />
              <button
                type="button"
                className="rounded-md bg-white px-3 py-2 text-sm font-medium text-gray-700 shadow-xs ring-1 ring-inset ring-gray-300 hover:bg-gray-50 dark:bg-white/5 dark:text-gray-300 dark:ring-white/10 dark:hover:bg-white/10"
                onClick={() => setFilters({})}
              >
                Clear filters
              </button>
            </div>
          </div>
          <div className="grid grid-cols-3 gap-2">
            {PRESETS.map((preset) => (
              <button
                key={preset.days}
                type="button"
                className="rounded-md bg-gray-50 px-3 py-2 text-sm font-medium text-gray-700 ring-1 ring-inset ring-gray-200 hover:bg-gray-100 dark:bg-white/5 dark:text-gray-300 dark:ring-white/10 dark:hover:bg-white/10"
                onClick={() => setPreset(preset.days)}
              >
                {preset.label}
              </button>
            ))}
          </div>
        </div>
      </section>

      <div className={loading ? "opacity-60 transition-opacity" : "transition-opacity"}>
        <KpiCards summary={summary} />
      </div>

      <section className="grid gap-6 lg:grid-cols-2">
        <Panel title="Category Distribution">
          <CategoryPieChart data={summary.categoryDistribution} />
        </Panel>
        <Panel title="Product Distribution">
          <ProductBarChart data={summary.productDistribution} />
        </Panel>
      </section>

      <Panel title="Daily Trend" subtitle="Feedback volume, last 14 days">
        <DailyTrendChart data={summary.dailyTrend} />
      </Panel>

      <FeedbackTableSection globalFilters={filters} />
    </div>
  );
}

function toDateInputValue(date: Date) {
  return date.toISOString().slice(0, 10);
}

function Panel({
  title,
  subtitle,
  children,
}: {
  title: string;
  subtitle?: string;
  children: React.ReactNode;
}) {
  return (
    <div className="rounded-xl bg-white p-5 shadow-sm ring-1 ring-gray-900/5 dark:bg-white/5 dark:ring-white/10">
      <h2 className="text-base font-semibold text-gray-900 dark:text-white">
        {title}
      </h2>
      {subtitle && (
        <p className="mt-0.5 text-sm text-gray-500 dark:text-gray-400">
          {subtitle}
        </p>
      )}
      <div className="mt-4">{children}</div>
    </div>
  );
}
