# Engineering Decision Log

## 1. Why did you choose this technology stack?

My first instinct was a split setup — an Express + Prisma API with a separate
React/Vite frontend — because that's the shape I'm most used to reasoning
about: clear boundary, independent deploys. I dropped it within the first
hour of planning. The assignment asks for one deployable product with a form,
a dashboard, and three APIs, built and shipped in a day. Two codebases means
two deploys, CORS, duplicated validation types, and an extra README section
explaining how to run both. None of that earns points; all of it burns time.

So the final stack is Next.js 16 (App Router) with TypeScript, where the
route handlers *are* the API and the pages are the frontend — one repo, one
Vercel deployment. Around it: Tailwind CSS for styling speed, Prisma on
PostgreSQL, NextAuth v5 with JWT sessions for auth, React Hook Form + Zod for
forms (one schema validates on both client and server — the same file is
imported by the form resolver and the route handler, so they can't drift),
Recharts for the dashboard, pino for structured logs, Upstash Redis for rate
limiting, and Resend for the OTP verification emails — called through its
plain HTTPS API rather than an SDK, because one `fetch` didn't justify a
dependency. Every piece was chosen for the same reason: it removes a category
of glue code I'd otherwise write by hand.

## 2. Why did you choose this database?

PostgreSQL on Neon. The honest deciding factor is that the core of this app
is the analytics dashboard, and analytics is aggregation: counts, averages,
group-bys per category and product, date-window comparisons. That's SQL's
home turf. I modeled `product`, `category`, and `status` as Prisma enums
instead of free strings specifically because a typo'd category would
*silently* vanish from `groupBy` results — the enum makes the database reject
bad data instead of the chart quietly lying. A document store would have made
the write path marginally easier and every read path worse.

Neon over a self-managed instance because it's serverless-shaped: the
pgbouncer pooling endpoint absorbs the connection churn that Vercel's
per-invocation cold starts create, and the free tier is enough for this.

## 3. Why did you structure your application this way?

Three decisions define the structure. First, route handlers stay thin —
parse, call a service, shape the response — and all business logic lives in
`lib/services/*.service.ts`. That's what the unit tests import directly, with
Prisma mocked, so `npm test` needs no database. Second, one Zod schema per
concern in `lib/validations/`, shared between client and server. Third, route
groups split the app surface: `(public)` for the landing and feedback pages,
`(auth)` for login/register/verify, `(admin)` for the dashboard, each with
its own layout, with `proxy.ts` enforcing session and role checks at the
edge of the admin surface. The folder tree reads like the permission model,
which is the property I care about most in a codebase this size.

## 4. What trade-offs did you make due to time constraints?

- `prisma db push` instead of proper migration files. Fine for one developer
  against one database; the first thing I'd regret with a team.
- JWT sessions with no revocation story. Sign-out just drops the cookie — a
  stolen token is valid until expiry.
- Unit tests cover the service layer only. No Playwright end-to-end suite; I
  verified the flows manually via curl against the running app instead.
- OTP state lives as three columns on `User` instead of a separate
  `VerificationToken` table. Simpler, but only one active code per user.
- The admin is a single env-var identity, not a managed account. Deliberate
  (no seed step, nothing to leak in the DB), but it caps at exactly one admin.
- No monitoring/observability beyond structured logs.

## 5. What would you improve if you had one more week?

In order: real migrations with a CI check that the schema and migration
history agree; Sentry for error tracking plus an uptime check on
`/api/health`; a Playwright suite covering the three flows that matter
(submit, verify, triage); a `pg_trgm` index because the dashboard search is
four `ILIKE contains` clauses that will table-scan at volume; queueing OTP
email sends instead of awaiting them inside the register request; an audit
trail on status changes (who moved it to Resolved, when); and CSV export,
because every internal tool grows one eventually.

## 6. What was the most difficult technical challenge you faced?

A login that failed silently with correct credentials. The admin password is
stored as a bcrypt hash in an env var, and bcrypt hashes start with `$2b$10$`.
Next.js's env loader expands `$VAR` references inside `.env` files, so it was
eating chunks of the hash before the app ever saw it — `bcrypt.compare`
against a mangled hash just returns false, indistinguishable from a wrong
password. What made it hard is that every component tested clean in
isolation: a standalone Node script loading the same `.env` with `dotenv`
(which doesn't expand by default) compared the hash successfully. The fix is
escaping the dollars (`\$2b\$10\$...`), which is now documented in
`.env.example` — with a note that Vercel's dashboard env vars *don't* expand,
so production needs the unescaped form. Same value, two encodings, depending
on who reads it. That one cost real time.

## 7. Which AI tools did you use?

Claude (Anthropic) as a pair programmer throughout — scaffolding, iterating
on features, and debugging — plus a second AI assistant for a stretch when I
hit the first tool's context limits. All AI output went through my review;
the architecture calls, the feature priorities, and the deviations from the
brief are mine.

## 8. Share one instance where AI helped you.

The bcrypt bug from question 6. I was staring at `CredentialsSignin` errors
with credentials I knew were right. The AI structured the debugging instead
of guessing: first prove the hash+password pair is valid in isolation (it
was), which eliminated bcrypt and the comparison logic entirely and left only
one suspect — whatever loads the env var. Then it identified the specific
mechanism, `@next/env`'s dollar-sign expansion, which I'd never have
suspected because my own test script used a loader that doesn't expand. From
"auth is broken" to "escape the dollars" took minutes once the search was
narrowed correctly. The value wasn't knowledge I lacked; it was elimination
discipline I was too frustrated to apply.

## 9. Share one instance where you disagreed with AI and why.

When I asked to gate feedback submission behind login, the AI pushed back
hard: the brief literally says "Public Feedback Form," and it recommended
keeping it public so the evaluator never hits a wall on the core flow. I
overruled it. A feedback tool for real businesses that accepts anonymous
internet traffic produces analytics you can't trust — the dashboard is the
product, and spam poisons it. I took the deviation with mitigations the AI
and I worked out together: documented demo credentials so evaluation stays
frictionless, a 30-second registration path, and this writeup owning the
choice. I'd rather defend a considered deviation than ship a requirement I
think is wrong for the product's stated purpose.

## 10. What would break first if this application suddenly had 100,000 users?

The dashboard's analytics path. `GET /api/analytics` runs six-plus
aggregation queries per request with zero caching, and the daily-trend
calculation fetches raw rows and buckets them in JavaScript — at 100k users'
worth of feedback that's a full table scan per dashboard load. Right behind
it: the search, whose four unindexed `ILIKE` clauses degrade linearly with
row count, and Neon's connection ceiling under Vercel's invocation fan-out
(pooling delays this; it doesn't remove it). The fixes are standard —
cache the summary with a short TTL, move trend bucketing into SQL
(`date_trunc` + `GROUP BY`), add a trigram index — but none of them are built
yet. Notably, the *write* path would hold up fine; it's the read path that
melts, which is the right failure mode for a feedback tool.

## 11. What is one thing in this assignment that you would improve, change, or challenge?

The brief asks for a public form and separately asks for rate limiting, but
it never asks the harder question that connects them: what's the abuse story?
"Public form" and "trustworthy analytics" are in real tension — one bored
person with curl can tilt every chart on the dashboard. I'd change the
assignment to make that tension explicit: "the form is public; explain how
you keep the dashboard honest." It would surface far more engineering
judgment than the current phrasing, because candidates would have to choose
between rate limits, auth walls, anomaly filtering, or accepting dirty data —
and defend it. That's the actual product decision this domain lives on, and
the assignment currently lets everyone skip it.
