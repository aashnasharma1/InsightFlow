"use client";

import { useEffect, useState, useCallback } from "react";

import type { Feedback, PaginatedFeedback } from "@/types";
import {
  PRODUCT_LABELS,
  CATEGORY_LABELS,
  STATUSES,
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
export function FeedbackTableSection() {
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
    if (filters.product) params.set("product", filters.product);
    if (filters.rating) params.set("rating", String(filters.rating));
    if (filters.dateFrom) params.set("dateFrom", filters.dateFrom);
    if (filters.dateTo) params.set("dateTo", filters.dateTo);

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
  }, [filters, page]);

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
      <h2 className="text-lg font-medium">Recent Feedback</h2>

      <FeedbackFilters value={filters} onChange={updateFilters} />

      {error && (
        <p className="rounded bg-red-50 p-3 text-sm text-red-700">{error}</p>
      )}

      <div className="overflow-x-auto rounded-lg border">
        <table className="w-full text-left text-sm">
          <thead className="border-b bg-gray-50 text-gray-600">
            <tr>
              <Th>Date</Th>
              <Th>Product</Th>
              <Th>Category</Th>
              <Th>Rating</Th>
              <Th>Subject</Th>
              <Th>Status</Th>
            </tr>
          </thead>
          <tbody>
            {loading && !data ? (
              <Empty>Loading…</Empty>
            ) : data && data.items.length > 0 ? (
              data.items.map((f) => (
                <tr key={f.id} className="border-b last:border-0">
                  <Td>{new Date(f.createdAt).toLocaleDateString()}</Td>
                  <Td>{PRODUCT_LABELS[f.product] ?? f.product}</Td>
                  <Td>{CATEGORY_LABELS[f.category] ?? f.category}</Td>
                  <Td>{f.rating != null ? "★".repeat(f.rating) : "—"}</Td>
                  <Td>{f.subject}</Td>
                  <Td>
                    <select
                      className="rounded border px-2 py-1 text-xs"
                      value={f.status}
                      onChange={(e) => updateStatus(f.id, e.target.value)}
                    >
                      {STATUSES.map((s) => (
                        <option key={s} value={s}>
                          {s}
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
          <span className="text-gray-500">
            Page {data.page} of {data.totalPages} · {data.total} total
          </span>
          <div className="flex gap-2">
            <button
              className="rounded border px-3 py-1 disabled:opacity-40"
              disabled={page <= 1}
              onClick={() => setPage((p) => p - 1)}
            >
              Previous
            </button>
            <button
              className="rounded border px-3 py-1 disabled:opacity-40"
              disabled={page >= data.totalPages}
              onClick={() => setPage((p) => p + 1)}
            >
              Next
            </button>
          </div>
        </div>
      )}
    </section>
  );
}

function Th({ children }: { children: React.ReactNode }) {
  return <th className="px-4 py-2 font-medium">{children}</th>;
}
function Td({ children }: { children: React.ReactNode }) {
  return <td className="px-4 py-2">{children}</td>;
}
function Empty({ children }: { children: React.ReactNode }) {
  return (
    <tr>
      <td colSpan={6} className="p-6 text-center text-gray-500">
        {children}
      </td>
    </tr>
  );
}
