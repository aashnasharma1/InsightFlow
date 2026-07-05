import Link from "next/link";

import { ThemeToggle } from "@/components/theme/ThemeToggle";

/**
 * Split-screen auth layout (adapted from a Tailwind Plus template): form panel
 * on the left, photo panel on large screens.
 */
export function AuthShell({
  title,
  subtitle,
  children,
}: {
  title: string;
  subtitle: React.ReactNode;
  children: React.ReactNode;
}) {
  return (
    <div className="flex min-h-screen bg-white dark:bg-gray-950">
      <div className="flex flex-1 flex-col justify-center px-4 py-12 sm:px-6 lg:flex-none lg:px-20 xl:px-24">
        <div className="mx-auto w-full max-w-sm lg:w-96">
          <div className="flex items-start justify-between">
            <Link href="/" className="flex items-center gap-2">
              <span className="flex size-10 items-center justify-center rounded-xl bg-indigo-600 text-base font-bold text-white"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2.5} strokeLinecap="round" strokeLinejoin="round" className="size-4" aria-hidden="true"><polyline points="3 13.5 7.5 13.5 10 7 14.5 18 17 11.5 21 11.5" /></svg></span>
            </Link>
            <ThemeToggle />
          </div>
          <h2 className="mt-8 text-2xl/9 font-bold tracking-tight text-gray-900 dark:text-white">
            {title}
          </h2>
          <p className="mt-2 text-sm/6 text-gray-500 dark:text-gray-400">
            {subtitle}
          </p>
          <div className="mt-10">{children}</div>
        </div>
      </div>
      <div className="relative hidden w-0 flex-1 lg:block">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          alt=""
          src="https://images.unsplash.com/photo-1496917756835-20cb06e75b4e?ixlib=rb-1.2.1&ixid=eyJhcHBfaWQiOjEyMDd9&auto=format&fit=crop&w=1908&q=80"
          className="absolute inset-0 size-full object-cover"
        />
        <div className="absolute inset-0 bg-indigo-950/30" />
      </div>
    </div>
  );
}
