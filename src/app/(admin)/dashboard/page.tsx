import { KpiCards } from "@/components/dashboard/KpiCards";
import { FeedbackTableSection } from "@/components/dashboard/FeedbackTableSection";
import { CategoryPieChart } from "@/components/charts/CategoryPieChart";
import { ProductBarChart } from "@/components/charts/ProductBarChart";
import { DailyTrendChart } from "@/components/charts/DailyTrendChart";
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

      <KpiCards summary={summary} />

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

      <FeedbackTableSection />
    </main>
  );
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
