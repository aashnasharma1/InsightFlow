"use client";

import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";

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
 * Public feedback submission form. Uses the shared Zod schema via zodResolver
 * so client validation matches the server exactly.
 *
 * Styling is intentionally minimal here — swap the raw inputs for shadcn/ui
 * primitives as they're added under components/ui.
 */
export function FeedbackForm() {
  const [submitted, setSubmitted] = useState(false);
  const [serverError, setServerError] = useState<string | null>(null);

  // TFieldValues = form input type, TTransformedValues = validated output type,
  // so zodResolver's pre/post-validation shapes both line up.
  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<FeedbackFormValues, unknown, FeedbackInput>({
    resolver: zodResolver(feedbackSchema),
  });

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
      <div className="rounded-lg border border-green-300 bg-green-50 p-6 text-green-800">
        <p className="font-medium">Feedback submitted successfully.</p>
        <button
          className="mt-3 text-sm underline"
          onClick={() => setSubmitted(false)}
        >
          Submit more feedback
        </button>
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-4" noValidate>
      {serverError && (
        <p className="rounded bg-red-50 p-3 text-sm text-red-700">
          {serverError}
        </p>
      )}

      <div className="grid gap-4 sm:grid-cols-2">
        <Field label="Name (optional)" error={errors.name?.message}>
          <input className="input" type="text" {...register("name")} />
        </Field>
        <Field label="Email (optional)" error={errors.email?.message}>
          <input className="input" type="email" {...register("email")} />
        </Field>
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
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
      </div>

      <Field label="Rating (optional)" error={errors.rating?.message}>
        <select className="input" defaultValue="" {...register("rating")}>
          <option value="">No rating</option>
          {[1, 2, 3, 4, 5].map((n) => (
            <option key={n} value={n}>
              {"★".repeat(n)} ({n})
            </option>
          ))}
        </select>
      </Field>

      <Field label="Subject" error={errors.subject?.message}>
        <input className="input" type="text" {...register("subject")} />
      </Field>

      <Field label="Feedback Message" error={errors.message?.message}>
        <textarea className="input" rows={5} {...register("message")} />
      </Field>

      <button
        type="submit"
        disabled={isSubmitting}
        className="rounded-md bg-black px-4 py-2 text-white disabled:opacity-50"
      >
        {isSubmitting ? "Submitting…" : "Submit Feedback"}
      </button>
    </form>
  );
}

function Field({
  label,
  error,
  children,
}: {
  label: string;
  error?: string;
  children: React.ReactNode;
}) {
  return (
    <label className="block space-y-1">
      <span className="text-sm font-medium">{label}</span>
      {children}
      {error && <span className="block text-sm text-red-600">{error}</span>}
    </label>
  );
}
