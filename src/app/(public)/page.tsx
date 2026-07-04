import { FeedbackForm } from "@/components/feedback-form/FeedbackForm";

/** Public feedback submission page (route: /). */
export default function HomePage() {
  return (
    <main className="mx-auto w-full max-w-2xl px-4 py-12">
      <header className="mb-8">
        <h1 className="text-3xl font-semibold">Share your feedback</h1>
        <p className="mt-2 text-gray-500">
          Report a bug, request a feature, or tell us what you think.
        </p>
      </header>
      <FeedbackForm />
    </main>
  );
}
