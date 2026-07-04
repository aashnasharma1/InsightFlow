import type { Feedback } from "@prisma/client";
import type { AnalyticsSummary } from "@/lib/services/analytics.service";

export type { Feedback, AnalyticsSummary };

/** Standard success envelope returned by the API (see lib/api-response.ts). */
export interface ApiSuccess<T> {
  success: true;
  data: T;
}

export interface ApiError {
  success: false;
  message: string;
  errors?: unknown;
}

export type ApiResponse<T> = ApiSuccess<T> | ApiError;

export interface PaginatedFeedback {
  items: Feedback[];
  total: number;
  page: number;
  limit: number;
  totalPages: number;
}
