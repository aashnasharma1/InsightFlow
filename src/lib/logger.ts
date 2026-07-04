import pino from "pino";

/**
 * Structured JSON logger. Must run under the Node.js runtime (not Edge) —
 * route handlers default to Node, so as long as no handler that logs sets
 * `export const runtime = 'edge'`, this is safe.
 *
 * Pretty-prints in development for readability; emits raw JSON in production
 * for log aggregators.
 */
export const logger = pino({
  level: process.env.LOG_LEVEL ?? "info",
  ...(process.env.NODE_ENV === "development"
    ? {
        transport: {
          target: "pino-pretty",
          options: { colorize: true, translateTime: "SYS:standard" },
        },
      }
    : {}),
});
