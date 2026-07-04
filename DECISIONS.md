# Engineering Decisions

Key trade-offs made building this platform, with the reasoning behind each.

## Enums over lookup tables for `product` / `category` / `status`

Modeled as Prisma enums, not a lookup table or free strings. This gives a
DB-level constraint against typos — which would otherwise silently break
`groupBy` aggregations in the analytics layer — for a fixed, small list. Cost:
adding a new product/category needs a migration. Correct trade-off for this
scope; I'd move to a lookup table if admins needed to add categories at runtime.

## No `User`/admin table — admin identity in env vars

Single admin account, credentials stored as `ADMIN_EMAIL` + a bcrypt
`ADMIN_PASSWORD_HASH` in environment variables. Avoids an extra migration/seed
step for one non-changing identity. Explicitly **not** a multi-admin system —
that would warrant a real users table and a DB session adapter.

## NextAuth: Credentials provider + JWT sessions (no DB adapter)

JWT session strategy means no `sessions` table and no adapter — the session
lives in a signed cookie. Simplest correct setup for a single-admin app.

## Shared Zod schema for client + server validation

`lib/validations/feedback.schema.ts` is imported by both the client form (via
`zodResolver`) and the `POST /api/feedback` handler. One source of truth — client
and server validation can't drift.

## Thin route handlers, logic in a service layer

Route handlers parse the request, call a service, and shape the response. All
business logic lives in `lib/services/*.service.ts`, which is what the unit tests
exercise directly (Prisma mocked, no DB needed to run `npm test`).

## Rating is optional; averages filter nulls

Not all feedback types (e.g. a bug report) map onto a satisfaction rating, and a
required rating raises form abandonment. `rating` is nullable, and the average is
computed over non-null values only.

## Rate limiting via Upstash Redis, not in-memory

In-memory limiters are unreliable on Vercel serverless — each cold instance
resets its counter, providing no real protection. Upstash's sliding-window
limiter (10 req/min per IP on `POST /api/feedback`) is the platform-correct
approach and free-tier friendly. Disabled gracefully when Upstash env vars are
absent (local dev).

## Structured logging with pino (Node runtime)

`pino` emits JSON logs for aggregation in production and pretty-prints in dev.
Requires the Node.js runtime — fine because route handlers default to Node; no
logging handler is pinned to the Edge runtime.

## Env validation at startup

`lib/env.ts` validates `process.env` with Zod so missing/malformed config fails
loudly at boot rather than as an obscure error mid-request.

## Next.js 16 instead of 15

`create-next-app@latest` scaffolds Next 16 / React 19 / Tailwind 4 (current
stable). The spec recommended 15; 16 is a superset for our purposes.
