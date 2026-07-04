import { z } from "zod";

/**
 * Single source of truth for feedback validation. Imported by both the client
 * form (via zodResolver) and the POST /api/feedback route handler so client and
 * server never drift.
 *
 * Enum values mirror the Prisma enums exactly.
 */
export const PRODUCTS = [
  "WEBSITE",
  "MOBILE_APP",
  "CRM",
  "ANALYTICS_DASHBOARD",
  "API_PLATFORM",
  "OTHER",
] as const;

export const CATEGORIES = [
  "BUG_REPORT",
  "FEATURE_REQUEST",
  "COMPLAINT",
  "PRODUCT_FEEDBACK",
  "SUPPORT_REQUEST",
  "SUGGESTION",
] as const;

export const STATUSES = ["NEW", "REVIEWED", "RESOLVED"] as const;

/** Human-readable labels for the enum values, for use in UI dropdowns/tables. */
export const PRODUCT_LABELS: Record<(typeof PRODUCTS)[number], string> = {
  WEBSITE: "Website",
  MOBILE_APP: "Mobile App",
  CRM: "CRM",
  ANALYTICS_DASHBOARD: "Analytics Dashboard",
  API_PLATFORM: "API Platform",
  OTHER: "Other",
};

export const CATEGORY_LABELS: Record<(typeof CATEGORIES)[number], string> = {
  BUG_REPORT: "Bug Report",
  FEATURE_REQUEST: "Feature Request",
  COMPLAINT: "Complaint",
  PRODUCT_FEEDBACK: "Product Feedback",
  SUPPORT_REQUEST: "Support Request",
  SUGGESTION: "Suggestion",
};

export const feedbackSchema = z.object({
  // Optional contact fields — empty string coerced to undefined so an unfilled
  // input doesn't fail the email format check.
  name: z.string().trim().max(120).optional().or(z.literal("")),
  email: z
    .string()
    .trim()
    .email("Please enter a valid email")
    .optional()
    .or(z.literal("")),

  product: z.enum(PRODUCTS, { message: "Please select a product" }),
  category: z.enum(CATEGORIES, { message: "Please select a category" }),

  // Optional rating; when present it must be an integer 1-5. The form emits a
  // string (or "" for no rating), so preprocess "" -> undefined and coerce the
  // rest to a number before validating.
  rating: z.preprocess(
    (v) => (v === "" || v == null ? undefined : Number(v)),
    z.number().int().min(1).max(5).optional(),
  ),

  subject: z.string().trim().min(1, "Subject is required").max(200),
  message: z.string().trim().min(1, "Feedback message is required").max(5000),
});

// Output type (post-validation) — what the API and services consume.
export type FeedbackInput = z.infer<typeof feedbackSchema>;
// Input type (pre-validation) — what the form fields produce (rating is a raw
// select value). Used to type useForm's TFieldValues so zodResolver aligns.
export type FeedbackFormValues = z.input<typeof feedbackSchema>;

/** Body schema for PATCH /api/feedback/:id — status update only. */
export const updateStatusSchema = z.object({
  status: z.enum(STATUSES),
});

export type UpdateStatusInput = z.infer<typeof updateStatusSchema>;
