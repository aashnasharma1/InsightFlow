# InsightFlow — Customer Feedback Management Platform

A lightweight portal where public users submit feedback (bugs, feature requests, complaints, suggestions) and admins analyze trends through a protected dashboard.

## Tech Stack

- **Next.js 16** (App Router) + **TypeScript**
- **Tailwind CSS** (+ shadcn/ui primitives)
- **PostgreSQL** + **Prisma ORM**
- **NextAuth** (Credentials provider, JWT sessions) for admin auth
- **React Hook Form** + **Zod** (shared client/server validation)
- **Recharts** for analytics charts
- **pino** structured logging
- **Upstash Redis** rate limiting
- **Vitest** for unit tests

## Getting Started

```bash
# 1. Install dependencies
npm install

# 2. Configure environment
cp .env.example .env
#   - set DATABASE_URL (Neon or local Postgres)
#   - generate NEXTAUTH_SECRET:  openssl rand -base64 32
#   - leave NEXTAUTH_URL unset (origin is auto-detected via trustHost)
#   - generate ADMIN_PASSWORD_HASH:
#       node -e "console.log(require('bcryptjs').hashSync('yourpassword', 10))"

# 3. Set up the database
npm run db:push        # or: npm run db:migrate

# 4. Run
npm run dev            # http://localhost:3000
```

## Scripts

| Script | Purpose |
| --- | --- |
| `npm run dev` | Start the dev server |
| `npm run build` | `prisma generate` + production build |
| `npm run test` | Run unit tests (Vitest) |
| `npm run db:push` | Push Prisma schema to the DB |
| `npm run db:migrate` | Create/apply a migration |
| `npm run db:studio` | Open Prisma Studio |

## Routes

| Route | Access | Description |
| --- | --- | --- |
| `/` | Public | Landing page |
| `/register` | Public | Create a feedback account |
| `/login` | Public | Login (users + admin) |
| `/verify-email` | Signed-in users | OTP email verification |
| `/feedback` | Signed-in users | Feedback submission form |
| `/dashboard` | Admin only | KPIs, charts, recent feedback |

### Demo credentials

Feedback submission is gated to registered users (see DECISIONS.md for the
rationale), and new accounts verify their email with a 6-digit OTP before
submitting. Without `RESEND_API_KEY` set, the code is printed in the server
log instead of emailed (local-dev fallback). To try the app without registering:

| Role | Email | Password |
| --- | --- | --- |
| User (submit feedback, pre-verified) | `demo@insightflow.test` | `demo1234` |
| Admin (dashboard) | `admin@example.com` | `admin123` |

### Email verification (OTP)

New accounts must verify their email before submitting feedback:

1. Register → a 6-digit code is emailed (via [Resend](https://resend.com)) and
   you land on `/verify-email`.
2. Enter the code → verified → the feedback form unlocks.

Security properties: codes are stored only as bcrypt hashes, expire after
**10 minutes**, lock after **5 wrong attempts** (request a new code to reset),
and resends are limited to one per minute per user plus an IP rate limit.
Google sign-ins skip the OTP — Google has already verified the address.
Unverified accounts are blocked at both the page (`/feedback` redirects to
`/verify-email`) and the API (`POST /api/feedback` returns 403).

Delivery setup:

- Set `RESEND_API_KEY` in `.env` (free tier at resend.com). Restart the dev
  server after changing env vars.
- Optionally set `EMAIL_FROM` to a sender on a domain you've verified in
  Resend. Without it, Resend's shared test sender is used, which **only
  delivers to the email address that owns the Resend account** — fine for
  local testing; verify a domain for real recipients.
- With no `RESEND_API_KEY` at all, the code is logged to the server console
  instead (local-dev fallback), so the flow stays fully testable offline.

## API

| Endpoint | Access | Description |
| --- | --- | --- |
| `POST /api/auth/register` | Public (rate-limited) | Create a user account |
| `POST /api/auth/verify-email` | Signed-in users | Confirm the emailed 6-digit code |
| `POST /api/auth/resend-otp` | Signed-in users (rate-limited) | Re-send the verification code |
| `POST /api/feedback` | Verified users (rate-limited) | Submit feedback |
| `GET /api/feedback` | Admin | List (paginated, filterable, searchable) |
| `PATCH /api/feedback/:id` | Admin | Update status (`NEW`/`REVIEWED`/`RESOLVED`) |
| `GET /api/analytics` | Admin | Dashboard summary |
| `GET /api/health` | Public | Liveness probe → `{ "status": "ok" }` |
| `/api/auth/[...nextauth]` | Public | NextAuth handlers |

## Project Structure

```
src/
├── app/
│   ├── (public)/        # public feedback form (route: /)
│   ├── (admin)/         # grouped admin surface + shared layout
│   │   ├── dashboard/   # route: /dashboard
│   │   └── login/       # route: /login
│   └── api/             # route handlers (the HTTP backend)
├── components/          # feedback-form, dashboard, charts, ui
├── lib/                 # prisma, auth, env, logger, rate-limit, validations, services
├── proxy.ts             # protects /dashboard + admin API (Next 16 middleware)
└── types/
prisma/schema.prisma
tests/                   # Vitest unit tests for the service layer
```

Route groups `(public)` / `(admin)` organize the admin section under its own
layout without changing URLs — `/`, `/dashboard`, `/login` are unaffected.

Business logic lives in `lib/services/*` (unit-tested directly); route handlers stay thin.

## Deployment

- **App:** Vercel
- **Database:** Neon PostgreSQL

Set all variables from `.env.example` in the Vercel project settings.

## CI/CD

GitHub Actions workflows live in `.github/workflows/`.

- `ci.yml` runs on pull requests and pushes to `main`/`master`.
- `deploy.yml` runs on pushes to `main`/`master` and can also be started manually from GitHub Actions.
- CI installs dependencies, runs linting, runs tests, and builds the Next.js app.
- Deployment uses Vercel production deploys and is skipped until the required GitHub Actions secrets are configured.

Add these GitHub Actions repository secrets before using deployment:

| Secret | Purpose |
| --- | --- |
| `VERCEL_ORG_ID` | Vercel team/user id |
| `VERCEL_PROJECT_ID` | Vercel project id |
| `VERCEL_TOKEN` | Vercel access token |
| `DATABASE_URL` | Production Neon/Postgres URL |
| `NEXTAUTH_SECRET` | Production auth secret |
| `NEXTAUTH_URL` | Optional — leave unset; `trustHost` derives the origin from the request |
| `ADMIN_EMAIL` | Admin login email |
| `ADMIN_PASSWORD_HASH` | Escaped bcrypt hash for the admin password |
| `GOOGLE_CLIENT_ID` | Optional Google OAuth client id |
| `GOOGLE_CLIENT_SECRET` | Optional Google OAuth secret |
| `UPSTASH_REDIS_REST_URL` | Optional rate limit Redis URL |
| `UPSTASH_REDIS_REST_TOKEN` | Optional rate limit Redis token |
| `RESEND_API_KEY` | Optional — sends OTP verification emails (logged to console when unset) |
| `EMAIL_FROM` | Optional verified sender for OTP emails |

See [DECISIONS.md](./DECISIONS.md) for engineering trade-offs.
