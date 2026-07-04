"use client";

import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { StarIcon, CheckCircleIcon } from "@heroicons/react/24/solid";
import { StarIcon as StarOutlineIcon } from "@heroicons/react/24/outline";

import {
  feedbackSchema,
  type FeedbackInput,
  type FeedbackFormValues,
  PRODUCTS,
  CATEGORIES,
  PRODUCT_LABELS,
  CATEGORY_LABELS,
} from "@/lib/validations/feedback.schema";

/**
 * Feedback submission form (authenticated users). Uses the shared Zod schema
 * via zodResolver so client validation matches the server exactly. Rating is
 * an interactive star control. Contact fields prefill from the session but
 * stay editable (and optional).
 */
export function FeedbackForm({
  defaultName,
  defaultEmail,
}: {
  defaultName?: string;
  defaultEmail?: string;
}) {
  const [submitted, setSubmitted] = useState(false);
  const [serverError, setServerError] = useState<string | null>(null);
  const [hoverRating, setHoverRating] = useState<number | null>(null);

  const {
    register,
    handleSubmit,
    reset,
    setValue,
    watch,
    formState: { errors, isSubmitting },
  } = useForm<FeedbackFormValues, unknown, FeedbackInput>({
    resolver: zodResolver(feedbackSchema),
    defaultValues: { name: defaultName ?? "", email: defaultEmail ?? "" },
  });

  const rating = watch("rating");
  const ratingValue = typeof rating === "number" ? rating : undefined;

  async function onSubmit(values: FeedbackInput) {
    setServerError(null);
    const res = await fetch("/api/feedback", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(values),
    });

    if (!res.ok) {
      const body = await res.json().catch(() => null);
      setServerError(body?.message ?? "Something went wrong.");
      return;
    }

    reset();
    setSubmitted(true);
  }

  if (submitted) {
    return (
      <div className="rounded-2xl bg-white p-10 text-center shadow-sm ring-1 ring-gray-900/5 dark:bg-white/5 dark:ring-white/10">
        <CheckCircleIcon className="mx-auto size-12 text-green-500" />
        <h2 className="mt-4 text-xl font-semibold text-gray-900 dark:text-white">
          Feedback submitted successfully.
        </h2>
        <p className="mt-2 text-sm text-gray-600 dark:text-gray-400">
          Thank you — your feedback is already on its way to the team.
        </p>
        <button
          className="mt-6 rounded-md bg-indigo-600 px-3.5 py-2.5 text-sm font-semibold text-white shadow-xs hover:bg-indigo-500 dark:bg-indigo-500 dark:hover:bg-indigo-400"
          onClick={() => setSubmitted(false)}
        >
          Submit more feedback
        </button>
      </div>
    );
  }

  return (
    <form
      onSubmit={handleSubmit(onSubmit)}
      noValidate
      className="rounded-2xl bg-white p-6 shadow-sm ring-1 ring-gray-900/5 sm:p-10 dark:bg-white/5 dark:ring-white/10"
    >
      {serverError && (
        <p className="mb-6 rounded-md bg-red-50 p-3 text-sm text-red-700 ring-1 ring-red-600/10 dark:bg-red-500/10 dark:text-red-400 dark:ring-red-500/20">
          {serverError}
        </p>
      )}

      <div className="grid grid-cols-1 gap-x-6 gap-y-6 sm:grid-cols-2">
        <Field label="Name" hint="Optional" error={errors.name?.message}>
          <input
            className="input"
            type="text"
            placeholder="Jane Doe"
            {...register("name")}
          />
        </Field>

        <Field label="Email" hint="Optional" error={errors.email?.message}>
          <input
            className="input"
            type="email"
            placeholder="jane@example.com"
            {...register("email")}
          />
        </Field>

        <Field label="Product" error={errors.product?.message}>
          <select className="input" defaultValue="" {...register("product")}>
            <option value="" disabled>
              Select a product
            </option>
            {PRODUCTS.map((p) => (
              <option key={p} value={p}>
                {PRODUCT_LABELS[p]}
              </option>
            ))}
          </select>
        </Field>

        <Field label="Category" error={errors.category?.message}>
          <select className="input" defaultValue="" {...register("category")}>
            <option value="" disabled>
              Select a category
            </option>
            {CATEGORIES.map((c) => (
              <option key={c} value={c}>
                {CATEGORY_LABELS[c]}
              </option>
            ))}
          </select>
        </Field>

        <div className="sm:col-span-2">
          <Field
            label="How was your experience?"
            hint="Optional"
            error={errors.rating?.message}
          >
            <div className="flex items-center gap-1" role="radiogroup" aria-label="Rating">
              {[1, 2, 3, 4, 5].map((n) => {
                const active = (hoverRating ?? ratingValue ?? 0) >= n;
                return (
                  <button
                    key={n}
                    type="button"
                    role="radio"
                    aria-checked={ratingValue === n}
                    aria-label={`${n} star${n > 1 ? "s" : ""}`}
                    onMouseEnter={() => setHoverRating(n)}
                    onMouseLeave={() => setHoverRating(null)}
                    onClick={() =>
                      // Clicking the current rating clears it (rating is optional).
                      setValue("rating", ratingValue === n ? undefined : n, {
                        shouldValidate: true,
                      })
                    }
                    className="rounded p-0.5 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-600"
                  >
                    {active ? (
                      <StarIcon className="size-8 text-amber-400" />
                    ) : (
                      <StarOutlineIcon className="size-8 text-gray-300 dark:text-gray-600" />
                    )}
                  </button>
                );
              })}
              {ratingValue ? (
                <span className="ml-2 text-sm text-gray-500 dark:text-gray-400">
                  {ratingValue}/5 · click again to clear
                </span>
              ) : (
                <span className="ml-2 text-sm text-gray-400 dark:text-gray-500">
                  No rating
                </span>
              )}
            </div>
          </Field>
        </div>

        <div className="sm:col-span-2">
          <Field label="Subject" error={errors.subject?.message}>
            <input
              className="input"
              type="text"
              placeholder="e.g. Login issue, Need dark mode, Slow loading"
              {...register("subject")}
            />
          </Field>
        </div>

        <div className="sm:col-span-2">
          <Field label="Feedback message" error={errors.message?.message}>
            <textarea
              className="input resize-y"
              rows={5}
              placeholder="Tell us what happened, what you'd like to see, or what we could do better…"
              {...register("message")}
            />
          </Field>
        </div>
      </div>

      <div className="mt-8 flex items-center justify-end gap-x-4 border-t border-gray-900/10 pt-6 dark:border-white/10">
        <span className="text-xs text-gray-400 dark:text-gray-500">
          We only use your email to follow up on this feedback.
        </span>
        <button
          type="submit"
          disabled={isSubmitting}
          className="rounded-md bg-indigo-600 px-4 py-2.5 text-sm font-semibold text-white shadow-xs hover:bg-indigo-500 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-600 disabled:opacity-50 dark:bg-indigo-500 dark:hover:bg-indigo-400"
        >
          {isSubmitting ? "Submitting…" : "Submit feedback"}
        </button>
      </div>
    </form>
  );
}

function Field({
  label,
  hint,
  error,
  children,
}: {
  label: string;
  hint?: string;
  error?: string;
  children: React.ReactNode;
}) {
  return (
    <div>
      <div className="flex items-baseline justify-between">
        <label className="block text-sm/6 font-medium text-gray-900 dark:text-white">
          {label}
        </label>
        {hint && (
          <span className="text-xs text-gray-400 dark:text-gray-500">{hint}</span>
        )}
      </div>
      <div className="mt-1.5">{children}</div>
      {error && (
        <p className="mt-1.5 text-sm text-red-600 dark:text-red-400">{error}</p>
      )}
    </div>
  );
}
