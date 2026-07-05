"use client";

import { useState } from "react";
import Link from "next/link";
import { Dialog, DialogPanel } from "@headlessui/react";
import { Bars3Icon, XMarkIcon } from "@heroicons/react/24/outline";
import {
  ChartPieIcon,
  ChatBubbleLeftRightIcon,
  FunnelIcon,
  LockClosedIcon,
  ServerStackIcon,
  StarIcon,
} from "@heroicons/react/20/solid";

import { ThemeToggle } from "@/components/theme/ThemeToggle";

/**
 * Public landing page (route: /). Adapted from a Tailwind Plus marketing
 * template; sections trimmed to what this product truthfully offers. The
 * feedback form lives at /feedback, the admin console at /dashboard.
 */
const navigation = [
  { name: "Features", href: "#features" },
  { name: "How it works", href: "#how-it-works" },
  // { name: "Dashboard", href: "/dashboard" },
];

const features = [
  {
    name: "Structured feedback.",
    description:
      "Bug reports, feature requests, complaints, and suggestions — every submission lands with a category and product attached, ready to analyze.",
    icon: ChatBubbleLeftRightIcon,
  },
  {
    name: "Star ratings.",
    description:
      "Optional 1–5 ratings capture sentiment without forcing a score on feedback types where it doesn't fit.",
    icon: StarIcon,
  },
  {
    name: "Live analytics.",
    description:
      "KPI cards, category and product distributions, and a 14-day trend — aggregated in real time as feedback arrives.",
    icon: ChartPieIcon,
  },
  {
    name: "Search & filters.",
    description:
      "Slice submissions by category, product, rating, or date range, and full-text search across subjects, messages, and contacts.",
    icon: FunnelIcon,
  },
  {
    name: "Secure admin console.",
    description:
      "Submissions require an account, and the dashboard is admin-only — every surface sits behind authenticated, role-checked sessions.",
    icon: LockClosedIcon,
  },
  {
    name: "Production-aware API.",
    description:
      "Validated inputs, structured logging, health checks, and rate limiting on the write endpoints.",
    icon: ServerStackIcon,
  },
];

const steps = [
  {
    step: "01",
    title: "Share feedback",
    body: "Create an account in seconds, then submit feedback in under a minute — pick a product, choose a category, rate it, describe it.",
  },
  {
    step: "02",
    title: "We aggregate it",
    body: "Every submission is validated, stored, and folded into live distributions and daily trends automatically.",
  },
  {
    step: "03",
    title: "Teams act on it",
    body: "Admins search, filter, and triage submissions — marking items reviewed or resolved as the team works through them.",
  },
];

export default function LandingPage() {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  return (
    <div className="bg-white dark:bg-gray-950">
      {/* Header */}
      <header className="absolute inset-x-0 top-0 z-50">
        <nav
          aria-label="Global"
          className="flex items-center justify-between p-6 lg:px-8"
        >
          <div className="flex lg:flex-1">
            <Link href="/" className="-m-1.5 flex items-center gap-2 p-1.5">
              <span className="flex size-8 items-center justify-center rounded-lg bg-indigo-600 text-sm font-bold text-white">
                <span className="text-white"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2.5} strokeLinecap="round" strokeLinejoin="round" className="size-4" aria-hidden="true"><polyline points="3 13.5 7.5 13.5 10 7 14.5 18 17 11.5 21 11.5" /></svg></span>
              </span>
              <span className="text-sm font-semibold text-gray-900 dark:text-white">
                InsightFlow
              </span>
            </Link>
          </div>
          <div className="flex lg:hidden">
            <button
              type="button"
              onClick={() => setMobileMenuOpen(true)}
              className="-m-2.5 inline-flex items-center justify-center rounded-md p-2.5 text-gray-500 dark:text-gray-400"
            >
              <span className="sr-only">Open main menu</span>
              <Bars3Icon aria-hidden="true" className="size-6" />
            </button>
          </div>
          <div className="hidden lg:flex lg:gap-x-12">
            {navigation.map((item) => (
              <a
                key={item.name}
                href={item.href}
                className="text-sm/6 font-semibold text-gray-900 dark:text-white"
              >
                {item.name}
              </a>
            ))}
          </div>
          <div className="hidden lg:flex lg:flex-1 lg:items-center lg:justify-end lg:gap-4">
            <ThemeToggle />
            <Link
              href="/login"
              className="text-sm/6 font-semibold text-gray-900 dark:text-white"
            >
              Log in <span aria-hidden="true">&rarr;</span>
            </Link>
          </div>
        </nav>
        <Dialog
          open={mobileMenuOpen}
          onClose={setMobileMenuOpen}
          className="lg:hidden"
        >
          <div className="fixed inset-0 z-50" />
          <DialogPanel className="fixed inset-y-0 right-0 z-50 w-full overflow-y-auto bg-white p-6 sm:max-w-sm sm:ring-1 sm:ring-gray-900/10 dark:bg-gray-900 dark:sm:ring-gray-100/10">
            <div className="flex items-center justify-between">
              <Link href="/" className="-m-1.5 flex items-center gap-2 p-1.5">
                <span className="flex size-8 items-center justify-center rounded-lg bg-indigo-600 text-sm font-bold text-white">
                <span className="text-white"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2.5} strokeLinecap="round" strokeLinejoin="round" className="size-4" aria-hidden="true"><polyline points="3 13.5 7.5 13.5 10 7 14.5 18 17 11.5 21 11.5" /></svg></span>
              </span>
                <span className="text-sm font-semibold text-gray-900 dark:text-white">
                  InsightFlow
                </span>
              </Link>
              <div className="flex items-center gap-2">
              <ThemeToggle />
              <button
                type="button"
                onClick={() => setMobileMenuOpen(false)}
                className="-m-2.5 rounded-md p-2.5 text-gray-700 dark:text-gray-400"
              >
                <span className="sr-only">Close menu</span>
                <XMarkIcon aria-hidden="true" className="size-6" />
              </button>
              </div>
            </div>
            <div className="mt-6 flow-root">
              <div className="-my-6 divide-y divide-gray-500/10 dark:divide-gray-500/25">
                <div className="space-y-2 py-6">
                  {navigation.map((item) => (
                    <a
                      key={item.name}
                      href={item.href}
                      onClick={() => setMobileMenuOpen(false)}
                      className="-mx-3 block rounded-lg px-3 py-2 text-base/7 font-semibold text-gray-900 hover:bg-gray-50 dark:text-white dark:hover:bg-white/5"
                    >
                      {item.name}
                    </a>
                  ))}
                </div>
                <div className="py-6">
                  <Link
                    href="/login"
                    className="-mx-3 block rounded-lg px-3 py-2.5 text-base/7 font-semibold text-gray-900 hover:bg-gray-50 dark:text-white dark:hover:bg-white/5"
                  >
                    Log in
                  </Link>
                </div>
              </div>
            </div>
          </DialogPanel>
        </Dialog>
      </header>

      <main>
        {/* Hero */}
        <div className="relative isolate overflow-hidden pt-14">
          <div
            aria-hidden="true"
            className="absolute inset-x-0 -top-40 -z-10 transform-gpu overflow-hidden blur-3xl sm:-top-80"
          >
            <div
              style={{
                clipPath:
                  "polygon(74.1% 44.1%, 100% 61.6%, 97.5% 26.9%, 85.5% 0.1%, 80.7% 2%, 72.5% 32.5%, 60.2% 62.4%, 52.4% 68.1%, 47.5% 58.3%, 45.2% 34.5%, 27.5% 76.7%, 0.1% 64.9%, 17.9% 100%, 27.6% 76.8%, 76.1% 97.7%, 74.1% 44.1%)",
              }}
              className="relative left-[calc(50%-11rem)] aspect-1155/678 w-144.5 -translate-x-1/2 rotate-30 bg-linear-to-tr from-[#ff80b5] to-[#9089fc] opacity-25 sm:left-[calc(50%-30rem)] sm:w-288.75 dark:opacity-20"
            />
          </div>
          <div className="mx-auto max-w-7xl px-6 lg:px-8">
            <div className="mx-auto max-w-2xl py-20 sm:py-24 lg:py-32">
              <div className="hidden sm:mb-8 sm:flex sm:justify-center">
                <div className="relative rounded-full px-3 py-1 text-sm/6 text-gray-600 ring-1 ring-gray-900/10 hover:ring-gray-900/20 dark:text-gray-400 dark:ring-white/10 dark:hover:ring-white/20">
                  Every submission shapes what we build next.{" "}
                  <a
                    href="#how-it-works"
                    className="font-semibold text-indigo-600 dark:text-indigo-400"
                  >
                    <span aria-hidden="true" className="absolute inset-0" />
                    See how <span aria-hidden="true">&rarr;</span>
                  </a>
                </div>
              </div>
              <div className="text-center">
                <h1 className="text-5xl font-semibold tracking-tight text-balance text-gray-900 sm:text-7xl dark:text-white">
                  Customer feedback that drives decisions
                </h1>
                <p className="mt-8 text-lg font-medium text-pretty text-gray-600 sm:text-xl/8 dark:text-gray-400">
                  One place for your users to report bugs, request features, and
                  share what they think — and one dashboard for your team to
                  turn it all into trends, priorities, and action.
                </p>
                <div className="mt-10 flex items-center justify-center gap-x-6">
                  <Link
                    href="/feedback"
                    className="rounded-md bg-indigo-600 px-3.5 py-2.5 text-sm font-semibold text-white shadow-xs hover:bg-indigo-500 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-600 dark:bg-indigo-500 dark:hover:bg-indigo-400"
                  >
                    Share your feedback
                  </Link>
                  <a
                    href="#features"
                    className="text-sm/6 font-semibold text-gray-900 dark:text-white"
                  >
                    Learn more <span aria-hidden="true">→</span>
                  </a>
                </div>
              </div>
            </div>
          </div>
          <div
            aria-hidden="true"
            className="absolute inset-x-0 top-[calc(100%-13rem)] -z-10 transform-gpu overflow-hidden blur-3xl sm:top-[calc(100%-30rem)]"
          >
            <div
              style={{
                clipPath:
                  "polygon(74.1% 44.1%, 100% 61.6%, 97.5% 26.9%, 85.5% 0.1%, 80.7% 2%, 72.5% 32.5%, 60.2% 62.4%, 52.4% 68.1%, 47.5% 58.3%, 45.2% 34.5%, 27.5% 76.7%, 0.1% 64.9%, 17.9% 100%, 27.6% 76.8%, 76.1% 97.7%, 74.1% 44.1%)",
              }}
              className="relative left-[calc(50%+3rem)] aspect-1155/678 w-144.5 -translate-x-1/2 bg-linear-to-tr from-[#ff80b5] to-[#9089fc] opacity-25 sm:left-[calc(50%+36rem)] sm:w-288.75 dark:opacity-20"
            />
          </div>
        </div>

        {/* Feature section */}
        <div id="features" className="mx-auto max-w-7xl scroll-mt-24 pt-24 px-6 lg:px-8">
          <div className="mx-auto max-w-2xl sm:text-center">
            <h2 className="text-base/7 font-semibold text-indigo-600 dark:text-indigo-400">
              Everything you need
            </h2>
            <p className="mt-2 text-4xl font-semibold tracking-tight text-pretty text-gray-900 sm:text-5xl sm:text-balance dark:text-white">
              From raw feedback to product signal
            </p>
            <p className="mt-6 text-lg/8 text-gray-600 dark:text-gray-300">
              Built as a real product, not a demo — validated inputs on the way
              in, live analytics on the way out, and an admin console in between.
            </p>
          </div>
          <dl className="mx-auto mt-16 grid max-w-2xl grid-cols-1 gap-x-6 gap-y-10 text-base/7 text-gray-600 sm:grid-cols-2 lg:mx-0 lg:max-w-none lg:grid-cols-3 lg:gap-x-8 lg:gap-y-16 dark:text-gray-400">
            {features.map((feature) => (
              <div key={feature.name} className="relative pl-9">
                <dt className="inline font-semibold text-gray-900 dark:text-white">
                  <feature.icon
                    aria-hidden="true"
                    className="absolute top-1 left-1 size-5 text-indigo-600 dark:text-indigo-400"
                  />
                  {feature.name}
                </dt>{" "}
                <dd className="inline">{feature.description}</dd>
              </div>
            ))}
          </dl>
        </div>

        {/* How it works */}
        <div
          id="how-it-works"
          className="mx-auto mt-32 max-w-7xl scroll-mt-24 px-6 sm:mt-40 lg:px-8"
        >
          <div className="mx-auto max-w-2xl sm:text-center">
            <h2 className="text-base/7 font-semibold text-indigo-600 dark:text-indigo-400">
              How it works
            </h2>
            <p className="mt-2 text-4xl font-semibold tracking-tight text-pretty text-gray-900 sm:text-5xl dark:text-white">
              Three steps from voice to roadmap
            </p>
          </div>
          <ol className="mx-auto mt-16 grid max-w-2xl grid-cols-1 gap-8 lg:mx-0 lg:max-w-none lg:grid-cols-3">
            {steps.map((s) => (
              <li
                key={s.step}
                className="rounded-2xl p-8 ring-1 ring-gray-900/10 dark:ring-white/10"
              >
                <span className="text-sm font-semibold text-indigo-600 dark:text-indigo-400">
                  {s.step}
                </span>
                <h3 className="mt-3 text-lg font-semibold text-gray-900 dark:text-white">
                  {s.title}
                </h3>
                <p className="mt-2 text-base/7 text-gray-600 dark:text-gray-400">
                  {s.body}
                </p>
              </li>
            ))}
          </ol>
        </div>

        {/* CTA */}
        <div className="relative isolate mt-32 px-6 py-24 sm:mt-40 sm:py-32 lg:px-8">
          <div
            aria-hidden="true"
            className="absolute inset-x-0 -top-3 -z-10 transform-gpu overflow-hidden px-36 blur-3xl"
          >
            <div
              style={{
                clipPath:
                  "polygon(74.1% 44.1%, 100% 61.6%, 97.5% 26.9%, 85.5% 0.1%, 80.7% 2%, 72.5% 32.5%, 60.2% 62.4%, 52.4% 68.1%, 47.5% 58.3%, 45.2% 34.5%, 27.5% 76.7%, 0.1% 64.9%, 17.9% 100%, 27.6% 76.8%, 76.1% 97.7%, 74.1% 44.1%)",
              }}
              className="mx-auto aspect-1155/678 w-288.75 bg-linear-to-tr from-[#ff80b5] to-[#9089fc] opacity-25 dark:opacity-15"
            />
          </div>
          <div className="mx-auto max-w-2xl text-center">
            <h2 className="text-4xl font-semibold tracking-tight text-balance text-gray-900 sm:text-5xl dark:text-white">
              Have something to tell us?
            </h2>
            <p className="mx-auto mt-6 max-w-xl text-lg/8 text-pretty text-gray-600 dark:text-gray-400">
              It takes less than a minute, and every submission lands in front
              of the team the same day.
            </p>
            <div className="mt-10 flex items-center justify-center gap-x-6">
              <Link
                href="/feedback"
                className="rounded-md bg-indigo-600 px-3.5 py-2.5 text-sm font-semibold text-white shadow-xs hover:bg-indigo-500 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-600 dark:bg-indigo-500 dark:hover:bg-indigo-400"
              >
                Share your feedback
              </Link>
              <Link
                href="/dashboard"
                className="text-sm/6 font-semibold text-gray-900 dark:text-white"
              >
                View the dashboard <span aria-hidden="true">→</span>
              </Link>
            </div>
          </div>
        </div>
      </main>

      {/* Footer */}
      <footer className="mx-auto max-w-7xl border-t border-gray-200 px-6 py-12 lg:px-8 dark:border-white/10">
        <div className="flex flex-col items-center justify-between gap-6 sm:flex-row">
          <div className="flex items-center gap-2">
            <span className="flex size-7 items-center justify-center rounded-lg bg-indigo-600 text-xs font-bold text-white">
                <span className="text-white"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2.5} strokeLinecap="round" strokeLinejoin="round" className="size-4" aria-hidden="true"><polyline points="3 13.5 7.5 13.5 10 7 14.5 18 17 11.5 21 11.5" /></svg></span>
              </span>
            <span className="text-sm text-gray-600 dark:text-gray-400">
              InsightFlow — Customer Feedback Platform
            </span>
          </div>
          <div className="flex gap-x-6 text-sm text-gray-600 dark:text-gray-400">
            <Link href="/feedback" className="hover:text-gray-900 dark:hover:text-white">
              Feedback
            </Link>
            <Link href="/dashboard" className="hover:text-gray-900 dark:hover:text-white">
              Dashboard
            </Link>
            <a href="/api/health" className="hover:text-gray-900 dark:hover:text-white">
              API status
            </a>
          </div>
        </div>
      </footer>
    </div>
  );
}
