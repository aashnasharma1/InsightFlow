"use client";

import {
  PRODUCTS,
  CATEGORIES,
  PRODUCT_LABELS,
  CATEGORY_LABELS,
} from "@/lib/validations/feedback.schema";

/**
 * Search + filter controls for the recent feedback table (search, category,
 * product, rating, date range). Presentational stub — lift state up / sync to
 * URL query params when wiring the dashboard data flow in Phase 2.
 */
export interface FeedbackFilterValues {
  search?: string;
  category?: string;
  product?: string;
  rating?: number;
  dateFrom?: string;
  dateTo?: string;
}

export function FeedbackFilters({
  value,
  onChange,
}: {
  value: FeedbackFilterValues;
  onChange: (next: FeedbackFilterValues) => void;
}) {
  const set = (patch: Partial<FeedbackFilterValues>) =>
    onChange({ ...value, ...patch });

  return (
    <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-6">
      <input
        className="input lg:col-span-2"
        placeholder="Search subject, message, name, email…"
        value={value.search ?? ""}
        onChange={(e) => set({ search: e.target.value })}
      />

      <select
        className="input"
        value={value.category ?? ""}
        onChange={(e) => set({ category: e.target.value || undefined })}
      >
        <option value="">All categories</option>
        {CATEGORIES.map((c) => (
          <option key={c} value={c}>
            {CATEGORY_LABELS[c]}
          </option>
        ))}
      </select>

      <select
        className="input"
        value={value.product ?? ""}
        onChange={(e) => set({ product: e.target.value || undefined })}
      >
        <option value="">All products</option>
        {PRODUCTS.map((p) => (
          <option key={p} value={p}>
            {PRODUCT_LABELS[p]}
          </option>
        ))}
      </select>

      <select
        className="input"
        value={value.rating ?? ""}
        onChange={(e) =>
          set({ rating: e.target.value ? Number(e.target.value) : undefined })
        }
      >
        <option value="">Any rating</option>
        {[5, 4, 3, 2, 1].map((n) => (
          <option key={n} value={n}>
            {n} star{n > 1 ? "s" : ""}
          </option>
        ))}
      </select>

      <input
        className="input"
        type="date"
        value={value.dateFrom ?? ""}
        onChange={(e) => set({ dateFrom: e.target.value || undefined })}
      />
    </div>
  );
}
