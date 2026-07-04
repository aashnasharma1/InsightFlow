import pino from "pino";

/**
 * Structured JSON logger to stdout. Deliberately no pino-pretty transport:
 * transports spawn a worker thread (thread-stream) that doesn't survive
 * Next.js bundling — logs get swallowed silently in dev, which is worse than
 * ugly logs. Plain JSON works identically in dev, Vercel, and any aggregator.
 * Pipe through `npx pino-pretty` manually if you want pretty local output.
 *
 * Node runtime only (route handlers default to Node; nothing here is Edge).
 */
export const logger = pino({
  level: process.env.LOG_LEVEL ?? "info",
});
