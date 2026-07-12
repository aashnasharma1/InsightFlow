/**
 * Instant loading state for /dashboard. Shown by Next.js the moment
 * navigation starts, while the server runs the analytics queries — without
 * this, production looks frozen during the transition (dev masks the gap
 * with its compile indicator).
 */
export default function DashboardLoading() {
  return (
    <main className="mx-auto w-full max-w-7xl space-y-8 px-4 py-8 sm:px-6 lg:px-8">
      <div>
        <div className="h-7 w-44 animate-pulse rounded-md bg-gray-200 dark:bg-white/10" />
        <div className="mt-2 h-4 w-72 animate-pulse rounded-md bg-gray-200 dark:bg-white/10" />
      </div>
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {Array.from({ length: 4 }).map((_, i) => (
          <div
            key={i}
            className="h-24 animate-pulse rounded-xl bg-gray-200 dark:bg-white/10"
          />
        ))}
      </div>
      <div className="grid gap-6 lg:grid-cols-2">
        <div className="h-80 animate-pulse rounded-xl bg-gray-200 dark:bg-white/10" />
        <div className="h-80 animate-pulse rounded-xl bg-gray-200 dark:bg-white/10" />
      </div>
      <div className="h-72 animate-pulse rounded-xl bg-gray-200 dark:bg-white/10" />
    </main>
  );
}
