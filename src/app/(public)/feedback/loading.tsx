/** Instant loading state for /feedback while the server checks the session. */
export default function FeedbackLoading() {
  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-950">
      <main className="mx-auto w-full max-w-4xl px-4 py-12 sm:px-6 sm:py-16">
        <div className="h-5 w-32 animate-pulse rounded-md bg-gray-200 dark:bg-white/10" />
        <div className="mt-8 h-9 w-80 max-w-full animate-pulse rounded-md bg-gray-200 dark:bg-white/10" />
        <div className="mt-3 h-4 w-96 max-w-full animate-pulse rounded-md bg-gray-200 dark:bg-white/10" />
        <div className="mt-10 h-[28rem] animate-pulse rounded-2xl bg-gray-200 dark:bg-white/10" />
      </main>
    </div>
  );
}
