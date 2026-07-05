import Link from "next/link";

import { auth } from "@/lib/auth";
import { SignOutButton } from "@/components/dashboard/SignOutButton";
import { ThemeToggle } from "@/components/theme/ThemeToggle";

/**
 * Shared shell for the admin surface (dashboard, login, and any future admin
 * pages). Route groups `(admin)` / `(public)` don't affect URLs — they exist so
 * the admin section can carry its own layout without wrapping the public form.
 *
 * The sign-out button only renders when there's a session (i.e. not on /login).
 */
export default async function AdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const session = await auth();

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-950">
      <header className="sticky top-0 z-40 border-b border-gray-200 bg-white/80 backdrop-blur dark:border-white/10 dark:bg-gray-950/80">
        <div className="mx-auto flex w-full max-w-7xl items-center justify-between px-4 py-3 sm:px-6 lg:px-8">
          <Link href="/dashboard" className="flex items-center gap-2">
            <span className="flex size-8 items-center justify-center rounded-lg bg-indigo-600 text-sm font-bold text-white"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2.5} strokeLinecap="round" strokeLinejoin="round" className="size-4" aria-hidden="true"><polyline points="3 13.5 7.5 13.5 10 7 14.5 18 17 11.5 21 11.5" /></svg></span>
            <span className="text-sm font-semibold text-gray-900 dark:text-white">
              InsightFlow Admin
            </span>
          </Link>
          <nav className="flex items-center gap-4 text-sm text-gray-500 dark:text-gray-400">
            <Link
              href="/"
              className="hover:text-gray-900 dark:hover:text-white"
            >
              ← Public site
            </Link>
            <ThemeToggle />
            {session && <SignOutButton />}
          </nav>
        </div>
      </header>
      {children}
    </div>
  );
}
