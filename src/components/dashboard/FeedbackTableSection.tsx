"use client";

import { useEffect, useState, useCallback } from "react";
import { StarIcon } from "@heroicons/react/24/solid";

import type { Feedback, PaginatedFeedback } from "@/types";
import {
  PRODUCT_LABELS,
  CATEGORY_LABELS,
  STATUSES,
  STATUS_LABELS,
} from "@/lib/validations/feedback.schema";
import {
  FeedbackFilters,
  type FeedbackFilterValues,
} from "@/components/dashboard/FeedbackFilters";

/**
 * Interactive recent-feedback section: search + filters + paginated fetch from
 * GET /api/feedback, plus per-row status updates via PATCH /api/feedback/:id.
 *
 * Client component so it can hold filter state and refetch; the dashboard page
 * server-renders everything else (KPIs, charts).
 */
export function FeedbackTableSection({
  globalFilters = {},
}: {
  globalFilters?: Pick<FeedbackFilterValues, "product" | "dateFrom" | "dateTo">;
}) {
  const [filters, setFilters] = useState<FeedbackFilterValues>({});
  const [page, setPage] = useState(1);
  const [data, setData] = useState<PaginatedFeedback | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const load = useCallback(async () => {
    setLoading(true);
    setError(null);

    const params = new URLSearchParams();
    params.set("page", String(page));
    params.set("limit", "10");
    if (filters.search) params.set("search", filters.search);
    if (filters.category) params.set("category", filters.category);
    if (filters.status) params.set("status", filters.status);
    if (globalFilters.product) params.set("product", globalFilters.product);
    if (filters.rating) params.set("rating", String(filters.rating));
    if (globalFilters.dateFrom) params.set("dateFrom", globalFilters.dateFrom);
    if (globalFilters.dateTo) params.set("dateTo", globalFilters.dateTo);

    try {
      const res = await fetch(`/api/feedback?${params.toString()}`);
      if (!res.ok) throw new Error("Failed to load feedback");
      const body = await res.json();
      setData(body.data);
    } catch {
      setError("Could not load feedback.");
    } finally {
      setLoading(false);
    }
  }, [filters, globalFilters, page]);

  // Debounce so typing in the search box doesn't fire a request per keystroke.
  useEffect(() => {
    const t = setTimeout(load, 300);
    return () => clearTimeout(t);
  }, [load]);

  // Reset to page 1 whenever a filter changes.
  function updateFilters(next: FeedbackFilterValues) {
    setPage(1);
    setFilters(next);
  }

  async function updateStatus(id: string, status: string) {
    // Optimistic update; revert on failure.
    setData((prev) =>
      prev
        ? {
            ...prev,
            items: prev.items.map((f) =>
              f.id === id ? { ...f, status: status as Feedback["status"] } : f,
            ),
          }
        : prev,
    );

    const res = await fetch(`/api/feedback/${id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ status }),
    });
    if (!res.ok) load(); // refetch to restore the true value
  }

  return (
    <section className="space-y-4">
      <h2 className="text-lg font-semibold text-gray-900 dark:text-white">
        Recent Feedback
      </h2>

      <FeedbackFilters value={filters} onChange={updateFilters} compact />

      {error && (
        <p className="rounded-md bg-red-50 p-3 text-sm text-red-700 ring-1 ring-red-600/10 dark:bg-red-500/10 dark:text-red-400 dark:ring-red-500/20">
          {error}
        </p>
      )}

      <div className="overflow-x-auto rounded-xl bg-white shadow-sm ring-1 ring-gray-900/5 dark:bg-white/5 dark:ring-white/10">
        <table className="w-full text-left text-sm">
          <thead className="border-b border-gray-200 text-gray-500 dark:border-white/10 dark:text-gray-400">
            <tr>
              <Th>Date</Th>
              <Th>Product</Th>
              <Th>Category</Th>
              <Th>Rating</Th>
              <Th>Subject</Th>
              <Th>Status</Th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-100 text-gray-700 dark:divide-white/5 dark:text-gray-300">
            {loading && !data ? (
              <Empty>Loading…</Empty>
            ) : data && data.items.length > 0 ? (
              data.items.map((f) => (
                <tr
                  key={f.id}
                  className="hover:bg-gray-50 dark:hover:bg-white/5"
                >
                  <Td>
                    <span className="whitespace-nowrap tabular-nums">
                      {new Date(f.createdAt).toLocaleDateString()}
                    </span>
                  </Td>
                  <Td>{PRODUCT_LABELS[f.product] ?? f.product}</Td>
                  <Td>{CATEGORY_LABELS[f.category] ?? f.category}</Td>
                  <Td>
                    {f.rating != null ? (
                      <span className="inline-flex items-center gap-1 tabular-nums">
                        <StarIcon className="size-4 text-amber-400" />
                        {f.rating}
                      </span>
                    ) : (
                      <span className="text-gray-400 dark:text-gray-500">—</span>
                    )}
                  </Td>
                  <Td>
                    <span className="block max-w-64 truncate font-medium text-gray-900 dark:text-white">
                      {f.subject}
                    </span>
                  </Td>
                  <Td>
                    <select
                      aria-label={`Status for ${f.subject}`}
                      className={`rounded-full border-0 py-1 pr-7 pl-3 text-xs font-medium ring-1 ring-inset focus:ring-2 focus:ring-indigo-600 ${STATUS_STYLES[f.status] ?? STATUS_STYLES.NEW}`}
                      value={f.status}
                      onChange={(e) => updateStatus(f.id, e.target.value)}
                    >
                      {STATUSES.map((s) => (
                        <option key={s} value={s}>
                          {STATUS_LABELS[s]}
                        </option>
                      ))}
                    </select>
                  </Td>
                </tr>
              ))
            ) : (
              <Empty>No feedback matches these filters.</Empty>
            )}
          </tbody>
        </table>
      </div>

      {data && data.totalPages > 1 && (
        <div className="flex items-center justify-between text-sm">
          <span className="text-gray-500 dark:text-gray-400">
            Page {data.page} of {data.totalPages} · {data.total} total
          </span>
          <div className="flex gap-2">
            <PageButton disabled={page <= 1} onClick={() => setPage((p) => p - 1)}>
              Previous
            </PageButton>
            <PageButton
              disabled={page >= data.totalPages}
              onClick={() => setPage((p) => p + 1)}
            >
              Next
            </PageButton>
          </div>
        </div>
      )}
    </section>
  );
}

/** Status is state, not a series — badge tints, always paired with the label. */
const STATUS_STYLES: Record<string, string> = {
  NEW: "bg-blue-50 text-blue-700 ring-blue-600/20 dark:bg-blue-500/10 dark:text-blue-400 dark:ring-blue-500/20",
  REVIEWED:
    "bg-amber-50 text-amber-700 ring-amber-600/20 dark:bg-amber-500/10 dark:text-amber-400 dark:ring-amber-500/20",
  RESOLVED:
    "bg-green-50 text-green-700 ring-green-600/20 dark:bg-green-500/10 dark:text-green-400 dark:ring-green-500/20",
};

function Th({ children }: { children: React.ReactNode }) {
  return <th className="px-4 py-3 font-medium">{children}</th>;
}
function Td({ children }: { children: React.ReactNode }) {
  return <td className="px-4 py-3">{children}</td>;
}
function Empty({ children }: { children: React.ReactNode }) {
  return (
    <tr>
      <td colSpan={6} className="p-8 text-center text-gray-500 dark:text-gray-400">
        {children}
      </td>
    </tr>
  );
}
function PageButton({
  disabled,
  onClick,
  children,
}: {
  disabled: boolean;
  onClick: () => void;
  children: React.ReactNode;
}) {
  return (
    <button
      className="rounded-md bg-white px-3 py-1.5 text-sm font-medium text-gray-700 shadow-xs ring-1 ring-inset ring-gray-300 hover:bg-gray-50 disabled:opacity-40 dark:bg-white/5 dark:text-gray-300 dark:ring-white/10 dark:hover:bg-white/10"
      disabled={disabled}
      onClick={onClick}
    >
      {children}
    </button>
  );
}
