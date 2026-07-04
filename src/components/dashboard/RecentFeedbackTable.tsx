import type { Feedback } from "@/types";
import {
  PRODUCT_LABELS,
  CATEGORY_LABELS,
} from "@/lib/validations/feedback.schema";

/**
 * Recent feedback table. Columns: Date, Product, Category, Rating, Subject,
 * Status. Row-level status editing (the optional "mark as reviewed" action)
 * hooks into PATCH /api/feedback/:id — wire up in Phase 4.
 */
export function RecentFeedbackTable({ items }: { items: Feedback[] }) {
  return (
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
          {items.length === 0 ? (
            <tr>
              <td colSpan={6} className="p-6 text-center text-gray-500">
                No feedback yet.
              </td>
            </tr>
          ) : (
            items.map((f) => (
              <tr key={f.id} className="border-b last:border-0">
                <Td>{new Date(f.createdAt).toLocaleDateString()}</Td>
                <Td>{PRODUCT_LABELS[f.product] ?? f.product}</Td>
                <Td>{CATEGORY_LABELS[f.category] ?? f.category}</Td>
                <Td>{f.rating != null ? "★".repeat(f.rating) : "—"}</Td>
                <Td>{f.subject}</Td>
                <Td>{f.status}</Td>
              </tr>
            ))
          )}
        </tbody>
      </table>
    </div>
  );
}

function Th({ children }: { children: React.ReactNode }) {
  return <th className="px-4 py-2 font-medium">{children}</th>;
}
function Td({ children }: { children: React.ReactNode }) {
  return <td className="px-4 py-2">{children}</td>;
}
