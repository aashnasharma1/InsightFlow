import { Prisma } from "@prisma/client";

import { prisma } from "@/lib/prisma";
import type {
  FeedbackInput,
  UpdateStatusInput,
} from "@/lib/validations/feedback.schema";

/**
 * Feedback business logic. Route handlers stay thin and delegate here; these
 * functions are what the unit tests exercise directly.
 */

/** Normalize contact fields before persisting. */
function normalizeContact(input: FeedbackInput) {
  if (input.isAnonymous) {
    return {
      name: "Anonymous User",
      email: null,
    };
  }

  return {
    name: input.name?.trim() || null,
    email: input.email?.trim() || null,
  };
}

export async function createFeedback(input: FeedbackInput, userId?: string) {
  const { name, email } = normalizeContact(input);

  return prisma.feedback.create({
    data: {
      name,
      email,
      product: input.product,
      category: input.category,
      rating: input.rating ?? null,
      subject: input.subject,
      message: input.message,
      userId: userId ?? null,
    },
  });
}

export interface ListFeedbackParams {
  page?: number;
  limit?: number;
  category?: string;
  product?: string;
  status?: string;
  rating?: number;
  search?: string;
  dateFrom?: Date;
  dateTo?: Date;
}

export async function listFeedback(params: ListFeedbackParams) {
  const page = Math.max(1, params.page ?? 1);
  const limit = Math.min(100, Math.max(1, params.limit ?? 10));

  const where: Prisma.FeedbackWhereInput = {};

  if (params.category) where.category = params.category as never;
  if (params.product) where.product = params.product as never;
  if (params.status) where.status = params.status as never;
  if (params.rating) where.rating = params.rating;

  if (params.dateFrom || params.dateTo) {
    where.createdAt = {
      ...(params.dateFrom ? { gte: params.dateFrom } : {}),
      ...(params.dateTo ? { lte: params.dateTo } : {}),
    };
  }

  if (params.search) {
    const q = params.search;
    where.OR = [
      { subject: { contains: q, mode: "insensitive" } },
      { message: { contains: q, mode: "insensitive" } },
      { name: { contains: q, mode: "insensitive" } },
      { email: { contains: q, mode: "insensitive" } },
    ];
  }

  const [items, total] = await Promise.all([
    prisma.feedback.findMany({
      where,
      orderBy: { createdAt: "desc" },
      skip: (page - 1) * limit,
      take: limit,
    }),
    prisma.feedback.count({ where }),
  ]);

  return {
    items,
    total,
    page,
    limit,
    totalPages: Math.ceil(total / limit),
  };
}

export async function updateFeedbackStatus(
  id: string,
  input: UpdateStatusInput,
) {
  return prisma.feedback.update({
    where: { id },
    data: { status: input.status },
  });
}
