import Link from "next/link";
import { redirect } from "next/navigation";

import { auth } from "@/lib/auth";
import { isEmailVerified } from "@/lib/services/otp.service";
import { FeedbackForm } from "@/components/feedback-form/FeedbackForm";
import { SignOutButton } from "@/components/dashboard/SignOutButton";
import { ThemeToggle } from "@/components/theme/ThemeToggle";

/**
 * Feedback submission page (route: /feedback). Gated to authenticated users
 * by proxy.ts; the session is read here to prefill contact fields.
 */
export default async function FeedbackPage() {
  const session = await auth();

  // proxy.ts guarantees a session here; unverified accounts go verify first.
  if (session && !(await isEmailVerified(session.user.id))) {
    redirect("/verify-email");
  }

  return (
    <div className="relative isolate min-h-screen overflow-hidden bg-gray-50 dark:bg-gray-950">
      <div
        aria-hidden="true"
        className="absolute inset-x-0 -top-40 -z-10 transform-gpu overflow-hidden blur-3xl"
      >
        <div
          style={{
            clipPath:
              "polygon(74.1% 44.1%, 100% 61.6%, 97.5% 26.9%, 85.5% 0.1%, 80.7% 2%, 72.5% 32.5%, 60.2% 62.4%, 52.4% 68.1%, 47.5% 58.3%, 45.2% 34.5%, 27.5% 76.7%, 0.1% 64.9%, 17.9% 100%, 27.6% 76.8%, 76.1% 97.7%, 74.1% 44.1%)",
          }}
          className="relative left-[calc(50%-11rem)] aspect-1155/678 w-144.5 -translate-x-1/2 rotate-30 bg-linear-to-tr from-[#ff80b5] to-[#9089fc] opacity-20 sm:left-[calc(50%-30rem)] sm:w-288.75 dark:opacity-15"
        />
      </div>

      <main className="mx-auto w-full max-w-4xl px-4 py-12 sm:px-6 sm:py-16">
        <div className="flex items-center justify-between">
          <Link
            href="/"
            className="text-sm font-medium text-indigo-600 hover:text-indigo-500 dark:text-indigo-400"
          >
            &larr; Back to home
          </Link>
          <div className="flex items-center gap-3">
            {session?.user && (
              <span className="hidden text-sm text-gray-500 sm:inline dark:text-gray-400">
                Signed in as{" "}
                <span className="font-medium text-gray-900 dark:text-white">
                  {session.user.name ?? session.user.email}
                </span>
              </span>
            )}
            <ThemeToggle />
            {session?.user && <SignOutButton />}
          </div>
        </div>
        <header className="mt-6 mb-10">
          <h1 className="text-3xl font-semibold tracking-tight text-gray-900 sm:text-4xl dark:text-white">
            Share your feedback
          </h1>
          <p className="mt-3 text-base text-gray-600 dark:text-gray-400">
            Report a bug, request a feature, or tell us what you think. It takes
            less than a minute.
          </p>
        </header>
        <FeedbackForm
          defaultName={session?.user?.name ?? undefined}
          defaultEmail={session?.user?.email ?? undefined}
        />
      </main>
    </div>
  );
}
