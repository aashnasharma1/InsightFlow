"use client";

import { MagnifyingGlassIcon } from "@heroicons/react/20/solid";

import {
  PRODUCTS,
  CATEGORIES,
  STATUSES,
  PRODUCT_LABELS,
  CATEGORY_LABELS,
  STATUS_LABELS,
} from "@/lib/validations/feedback.schema";

/**
 * Search + filter controls for the recent feedback table: one control row
 * above the table (search, category, product, rating, date range).
 */
export interface FeedbackFilterValues {
  search?: string;
  category?: string;
  product?: string;
  status?: string;
  rating?: number;
  dateFrom?: string;
  dateTo?: string;
}

export function FeedbackFilters({
  value,
  onChange,
  compact = false,
}: {
  value: FeedbackFilterValues;
  onChange: (next: FeedbackFilterValues) => void;
  compact?: boolean;
}) {
  const set = (patch: Partial<FeedbackFilterValues>) =>
    onChange({ ...value, ...patch });

  return (
    <div className="grid grid-cols-2 gap-3 rounded-xl bg-white p-4 shadow-sm ring-1 ring-gray-900/5 sm:grid-cols-3 lg:grid-cols-7 dark:bg-white/5 dark:ring-white/10">
      <div className={`relative col-span-2 sm:col-span-3 ${compact ? "lg:col-span-3" : "lg:col-span-2"}`}>
        <MagnifyingGlassIcon className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-gray-400" />
        <input
          className="input pl-9"
          placeholder="Search subject, message, name, email…"
          aria-label="Search feedback"
          value={value.search ?? ""}
          onChange={(e) => set({ search: e.target.value })}
        />
      </div>

      <select
        className="input"
        aria-label="Filter by category"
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
        aria-label="Filter by status"
        value={value.status ?? ""}
        onChange={(e) => set({ status: e.target.value || undefined })}
      >
        <option value="">All statuses</option>
        {STATUSES.map((st) => (
          <option key={st} value={st}>
            {STATUS_LABELS[st]}
          </option>
        ))}
      </select>

      {!compact && (
        <select
          className="input"
          aria-label="Filter by product"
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
      )}

      <select
        className="input"
        aria-label="Filter by rating"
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

      {!compact && (
        <>
          <input
            className="input"
            type="date"
            aria-label="From date"
            title="From date"
            value={value.dateFrom ?? ""}
            onChange={(e) => set({ dateFrom: e.target.value || undefined })}
          />

          <input
            className="input"
            type="date"
            aria-label="To date"
            title="To date"
            value={value.dateTo ?? ""}
            onChange={(e) => set({ dateTo: e.target.value || undefined })}
          />
        </>
      )}
    </div>
  );
}
