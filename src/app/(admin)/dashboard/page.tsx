import { DashboardContent } from "@/components/dashboard/DashboardContent";
import { getSummary } from "@/lib/services/analytics.service";

// Reads live data behind auth — never statically prerender at build time.
export const dynamic = "force-dynamic";

/**
 * Admin dashboard (route: /dashboard). Protected by proxy.ts.
 *
 * KPIs + charts are server-rendered from the analytics service. The recent
 * feedback table is an interactive client section (search, filters, pagination,
 * status updates) that fetches GET/PATCH /api/feedback on its own.
 */
export default async function DashboardPage() {
  const summary = await getSummary();

  return (
    <main className="mx-auto w-full max-w-7xl space-y-8 px-4 py-8 sm:px-6 lg:px-8">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight text-gray-900 dark:text-white">
          Dashboard
        </h1>
        <p className="mt-1 text-sm text-gray-500 dark:text-gray-400">
          Live overview of customer feedback across all products.
        </p>
      </div>

      <DashboardContent initialSummary={summary} />
    </main>
  );
}
