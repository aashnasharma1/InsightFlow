import { PrismaClient } from "@prisma/client";

/**
 * Prisma client singleton. Next.js dev hot-reload re-evaluates modules on every
 * change, which would otherwise spawn a new PrismaClient (and a new connection
 * pool) each time and exhaust DB connections. Caching on `globalThis` avoids that.
 */
const globalForPrisma = globalThis as unknown as {
  prisma: PrismaClient | undefined;
};

export const prisma =
  globalForPrisma.prisma ??
  new PrismaClient({
    log: process.env.NODE_ENV === "development" ? ["error", "warn"] : ["error"],
  });

if (process.env.NODE_ENV !== "production") {
  globalForPrisma.prisma = prisma;
}
