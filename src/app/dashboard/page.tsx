import { KpiCards } from "@/components/dashboard/KpiCards";
import { RecentFeedbackTable } from "@/components/dashboard/RecentFeedbackTable";
import { CategoryPieChart } from "@/components/charts/CategoryPieChart";
import { ProductBarChart } from "@/components/charts/ProductBarChart";
import { DailyTrendChart } from "@/components/charts/DailyTrendChart";
import { getSummary } from "@/lib/services/analytics.service";
import { listFeedback } from "@/lib/services/feedback.service";

// Reads live data behind auth — never statically prerender at build time.
export const dynamic = "force-dynamic";

/**
 * Admin dashboard (route: /dashboard). Protected by middleware.ts.
 *
 * Server component: reads analytics + recent feedback directly through the
 * service layer (no client fetch needed for the initial render). Search/filter
 * interactivity gets layered on in Phase 2 via FeedbackFilters + a client
 * data hook.
 */
export default async function DashboardPage() {
  const [summary, recent] = await Promise.all([
    getSummary(),
    listFeedback({ limit: 10 }),
  ]);

  return (
    <main className="mx-auto w-full max-w-6xl space-y-8 px-4 py-10">
      <h1 className="text-2xl font-semibold">Admin Dashboard</h1>

      <KpiCards summary={summary} />

      <section className="grid gap-6 lg:grid-cols-2">
        <Panel title="Category Distribution">
          <CategoryPieChart data={summary.categoryDistribution} />
        </Panel>
        <Panel title="Product Distribution">
          <ProductBarChart data={summary.productDistribution} />
        </Panel>
      </section>

      <Panel title="Daily Trend (last 14 days)">
        <DailyTrendChart data={summary.dailyTrend} />
      </Panel>

      <section className="space-y-3">
        <h2 className="text-lg font-medium">Recent Feedback</h2>
        <RecentFeedbackTable items={recent.items} />
      </section>
    </main>
  );
}

function Panel({
  title,
  children,
}: {
  title: string;
  children: React.ReactNode;
}) {
  return (
    <div className="rounded-lg border p-4">
      <h2 className="mb-3 text-lg font-medium">{title}</h2>
      {children}
    </div>
  );
}
