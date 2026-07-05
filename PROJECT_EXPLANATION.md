# Customer Feedback Project Explanation

## 1. Project Overview

This project is a Customer Feedback Management Platform.

It allows users to:

- Register and log in
- Verify their email through an OTP code
- Submit feedback about a product
- Optionally hide their name/email on the submitted feedback

It allows admins to:

- Log in as an admin
- View feedback analytics
- Filter feedback by product, date, category, status, rating, and search text
- View charts and KPIs
- Update feedback status from Pending to In Progress or Resolved

The application is built as a full-stack Next.js project. That means the frontend pages and backend API routes live in the same codebase.

## 2. High-Level Architecture

The architecture is divided into these main layers:

1. UI Layer
   - Lives mostly inside `src/app` and `src/components`
   - Handles pages, forms, dashboard, charts, filters, and tables

2. API Layer
   - Lives inside `src/app/api`
   - Handles HTTP requests such as feedback submission, analytics, registration, and OTP verification

3. Business Logic Layer
   - Lives inside `src/lib/services`
   - Contains reusable logic for feedback, analytics, and OTP verification

4. Validation Layer
   - Lives inside `src/lib/validations`
   - Uses Zod schemas to validate form and API inputs

5. Data Layer
   - Uses Prisma and PostgreSQL
   - Prisma schema lives in `prisma/schema.prisma`

6. Auth and Security Layer
   - NextAuth handles login/session logic
   - `src/proxy.ts` protects private routes
   - Upstash Redis is used for rate limiting
   - bcrypt is used for password and OTP hashing

## 3. Tech Stack Used

- Next.js 16 App Router
- React 19
- TypeScript
- Tailwind CSS
- PostgreSQL
- Prisma ORM
- NextAuth v5
- Zod
- React Hook Form
- Recharts
- Upstash Redis
- bcryptjs
- pino
- Vitest

## 4. Why These Technologies Were Chosen

## Next.js Instead of Separate React and Express

Next.js was preferred because this project needs both frontend pages and backend APIs. With Next.js, both can exist in one codebase.

This avoids:

- Maintaining two separate projects
- Handling CORS between frontend and backend
- Duplicating validation types
- Managing two deployments

For a project like this, where the app has forms, dashboard pages, authentication, and APIs, Next.js gives a clean full-stack structure.

## TypeScript Instead of Plain JavaScript

TypeScript gives type safety across the project.

It helps catch mistakes early, especially when working with:

- API responses
- Prisma models
- Form data
- Dashboard data
- User roles and feedback status

This makes the code easier to maintain and safer to refactor.

## PostgreSQL Instead of MongoDB

PostgreSQL was preferred because the dashboard depends heavily on analytics.

The app needs:

- Counts
- Averages
- Grouping by product
- Grouping by category
- Grouping by status
- Date-based filtering
- Search and sorting

These operations are natural in SQL databases. A document database like MongoDB could store feedback easily, but analytics queries would become less straightforward.

## Prisma Instead of Raw SQL

Prisma was chosen because it provides:

- Type-safe database queries
- A clear schema file
- Easier database model management
- Better developer experience than writing raw SQL everywhere

Raw SQL is powerful, but for this project Prisma gives enough control while keeping the code readable.

## Zod Instead of Manual Validation

Zod is used because the same validation schema can be shared between the client and server.

For example, the feedback form uses the same schema that the API route uses. This prevents a common problem where the frontend allows one thing but the backend rejects it, or vice versa.

## React Hook Form Instead of Manual Form State

React Hook Form makes form handling easier and more efficient.

It works well with:

- Validation errors
- Loading states
- Zod integration
- Complex forms

It also avoids unnecessary re-renders compared to manually managing every input with React state.

## NextAuth Instead of Custom Authentication

NextAuth handles common authentication concerns:

- Credentials login
- JWT sessions
- Google OAuth support
- Session callbacks
- Login redirects

Writing authentication fully from scratch would take more time and introduce more security risks.

## Tailwind CSS Instead of Bootstrap or Plain CSS

Tailwind CSS was chosen for speed and flexibility.

It allows custom UI without relying heavily on prebuilt Bootstrap components. This is useful for dashboards because the UI needs filters, tables, charts, cards, and responsive layouts.

## Recharts Instead of D3 or Chart.js

Recharts was chosen because it works naturally with React components.

D3 is very powerful but lower-level and takes more time. Chart.js is also popular, but Recharts fits React dashboards well and is easier to compose with existing components.

## Upstash Redis Instead of In-Memory Rate Limiting

In-memory rate limiting does not work reliably in serverless deployments because each serverless instance can have its own memory.

Upstash Redis provides a shared external store, so rate limiting works across serverless function instances.

## Vitest Instead of Jest

Vitest is fast and works well with modern TypeScript projects.

It is used here to test service-layer logic without needing a real database by mocking Prisma.

## 5. Folder and File Explanation

## Root Files

### `package.json`

Contains project dependencies and scripts.

Important scripts:

- `npm run dev`: starts the development server
- `npm run build`: generates Prisma client and builds the app
- `npm run test`: runs unit tests
- `npm run lint`: runs linting
- `npm run db:push`: pushes Prisma schema to the database
- `npm run db:migrate`: creates and applies migrations
- `npm run db:studio`: opens Prisma Studio

### `README.md`

Contains setup instructions, routes, API details, demo credentials, deployment notes, and project overview.

### `DECISIONS.md`

Contains the engineering decision log. This is very useful for interviews because it explains why certain technical choices were made.

### `prisma/schema.prisma`

Defines the database schema.

Main models:

- `User`: stores registered users
- `Feedback`: stores submitted feedback

Main enums:

- `Product`
- `Category`
- `Status`
- `Role`

Using enums prevents invalid values from being saved to the database.

## `src/app`

This is the Next.js App Router folder.

It contains pages, layouts, and API routes.

### `src/app/layout.tsx`

The root layout of the whole application.

It wraps all pages and applies global providers/styles.

### `src/app/globals.css`

Global CSS and Tailwind styles.

### `src/app/(public)`

Contains public-facing pages.

Important pages:

- `page.tsx`: landing page
- `feedback/page.tsx`: feedback submission page

Even though the folder is named public, the feedback page itself is protected by authentication through `proxy.ts`.

### `src/app/(auth)`

Contains authentication-related pages.

Important pages:

- `login/page.tsx`
- `register/page.tsx`
- `verify-email/page.tsx`
- `verify-email/VerifyEmailForm.tsx`

### `src/app/(admin)`

Contains admin-only pages.

Important files:

- `layout.tsx`: admin layout
- `dashboard/page.tsx`: admin dashboard page

The dashboard is protected and only accessible to admin users.

## `src/app/api`

This folder contains backend API routes.

### `src/app/api/feedback/route.ts`

Handles:

- `POST /api/feedback`: submit feedback
- `GET /api/feedback`: admin fetches feedback list

The POST route checks:

- User is logged in
- User email is verified
- Rate limit is not exceeded
- Request body is valid

The GET route checks:

- User is logged in
- User has admin role

### `src/app/api/feedback/[id]/route.ts`

Handles:

- `PATCH /api/feedback/:id`

Used by admins to update feedback status.

### `src/app/api/analytics/route.ts`

Handles:

- `GET /api/analytics`

Returns dashboard analytics such as:

- Total feedback
- Today's feedback
- Average rating
- Category distribution
- Product distribution
- Daily trend

### `src/app/api/auth/register/route.ts`

Handles user registration.

It:

- Validates input
- Checks whether the email already exists
- Hashes the password
- Creates the user
- Sends an OTP verification code

### `src/app/api/auth/verify-email/route.ts`

Verifies the 6-digit OTP code entered by the user.

### `src/app/api/auth/resend-otp/route.ts`

Sends a fresh OTP code to the user.

It includes cooldown and rate-limit checks.

### `src/app/api/auth/[...nextauth]/route.ts`

Exposes NextAuth handlers.

### `src/app/api/health/route.ts`

Simple health check endpoint.

Useful for deployment monitoring.

## `src/components`

Contains reusable UI components.

### `src/components/feedback-form`

Contains the feedback form UI.

Important file:

- `FeedbackForm.tsx`

It uses:

- React Hook Form
- Zod resolver
- Shared feedback validation schema
- Star rating UI
- Anonymous feedback toggle

### `src/components/dashboard`

Contains dashboard components.

Important files:

- `DashboardContent.tsx`: main dashboard client component
- `FeedbackFilters.tsx`: filter controls
- `FeedbackTableSection.tsx`: feedback table, pagination, search, status update
- `KpiCards.tsx`: summary metric cards
- `SignOutButton.tsx`: sign-out button

### `src/components/charts`

Contains chart components.

Important files:

- `CategoryPieChart.tsx`
- `ProductBarChart.tsx`
- `DailyTrendChart.tsx`

These use Recharts to show dashboard analytics.

### `src/components/auth`

Contains authentication UI components.

Important files:

- `AuthShell.tsx`
- `GoogleButton.tsx`
- `PasswordStrength.tsx`

### `src/components/theme`

Contains dark/light theme components.

Important files:

- `ThemeProvider.tsx`
- `ThemeToggle.tsx`

## `src/lib`

This folder contains shared backend and application logic.

### `src/lib/auth.ts`

Configures NextAuth.

It supports:

- Credentials login
- Optional Google login
- JWT sessions
- Role stored in session token
- Admin login through environment variables

### `src/lib/prisma.ts`

Creates and exports the Prisma client used across the app.

### `src/lib/env.ts`

Validates environment variables with Zod.

This prevents the app from running with missing or malformed important config.

### `src/lib/api-response.ts`

Provides common success and error response helpers.

This keeps API responses consistent.

### `src/lib/logger.ts`

Sets up structured logging using pino.

### `src/lib/rate-limit.ts`

Sets up Upstash Redis rate limiting.

Used to protect routes like feedback submission, registration, and OTP resend.

### `src/lib/email.ts`

Sends verification emails using Resend's HTTP API.

If the Resend API key is missing in local development, the OTP code is logged instead of emailed.

## `src/lib/services`

This folder contains the main business logic.

### `feedback.service.ts`

Handles feedback-related logic:

- Create feedback
- Normalize contact fields
- List feedback with filters
- Search feedback
- Paginate feedback
- Update feedback status

### `analytics.service.ts`

Handles analytics logic:

- Total feedback count
- Today's feedback count
- Average rating
- Rating change
- Category distribution
- Product distribution
- Daily trend

### `otp.service.ts`

Handles OTP logic:

- Generate 6-digit code
- Hash code with bcrypt
- Store expiry time
- Check wrong attempt count
- Verify OTP
- Mark email as verified
- Enforce resend cooldown

## `src/lib/validations`

Contains Zod validation schemas.

### `feedback.schema.ts`

Defines:

- Product enum values
- Category enum values
- Status enum values
- Feedback form validation
- Status update validation
- Human-readable labels

This file is used by both frontend and backend.

### `auth.schema.ts`

Defines validation for authentication-related inputs such as registration.

## `src/types`

Contains shared TypeScript types.

Important file:

- `index.ts`

It exports types for:

- Feedback
- Analytics summary
- API response
- Paginated feedback

## `src/proxy.ts`

Protects private routes.

It checks:

- Whether the user is logged in
- Whether the user is admin for admin-only routes

Protected routes include:

- `/feedback`
- `/dashboard`
- `/api/analytics`

Some API routes also perform their own role checks for extra safety.

## `tests`

Contains unit tests using Vitest.

Important files:

- `feedback.service.test.ts`
- `analytics.service.test.ts`

These tests mock Prisma so they can run without a real database.

## `.github/workflows`

Contains CI/CD workflows.

Important files:

- `ci.yml`: runs lint, tests, and build
- `deploy.yml`: deploys to Vercel when secrets are configured

## 6. Important User Flows

## Feedback Submission Flow

1. User registers or logs in.
2. If newly registered, user verifies email with OTP.
3. User opens `/feedback`.
4. Feedback form is rendered.
5. User fills product, category, rating, subject, and message.
6. Client validates input using Zod.
7. Form sends data to `POST /api/feedback`.
8. API validates the data again.
9. API checks auth, email verification, and rate limit.
10. Feedback service stores the feedback using Prisma.
11. Feedback is saved in PostgreSQL.

## Admin Dashboard Flow

1. Admin logs in.
2. Admin opens `/dashboard`.
3. `proxy.ts` checks admin role.
4. Dashboard page calls analytics service.
5. Analytics service queries feedback data.
6. Dashboard renders KPI cards and charts.
7. Feedback table fetches paginated feedback from `/api/feedback`.
8. Admin can change feedback status.
9. Status update is sent to `PATCH /api/feedback/:id`.

## Registration and OTP Flow

1. User registers with name, email, and password.
2. Password is hashed with bcrypt.
3. User record is created.
4. OTP is generated.
5. OTP is hashed and stored.
6. OTP is sent by email.
7. User enters OTP on verification page.
8. Server compares entered OTP with hashed OTP.
9. If valid, user email is marked as verified.

## 7. Security Features

The project includes these security-related features:

- Passwords are hashed using bcrypt
- OTP codes are hashed before storing
- OTP codes expire after 10 minutes
- OTP verification locks after multiple wrong attempts
- Feedback submission requires login
- Email verification is required before feedback submission
- Admin routes require admin role
- API routes perform server-side auth checks
- Rate limiting protects sensitive endpoints
- Environment variables are validated at startup
- User input is validated with Zod

## 8. Trade-Offs and Limitations

Some known limitations:

- No end-to-end tests with Playwright
- No audit trail for admin status changes
- Analytics queries are not cached
- Search may become slow at large scale
- JWT sessions do not have server-side revocation
- OTP data is stored directly on the User table instead of a separate token table
- Admin identity is mainly environment-variable based
- No full monitoring setup beyond structured logs

These are acceptable for a small assignment/project, but they should be improved for production.

## 9. What Could Be Improved

If there was more time, the next improvements would be:

- Add Playwright end-to-end tests
- Add proper Prisma migration history
- Add caching for analytics
- Move daily trend calculation fully into SQL
- Add indexes for text search
- Add audit logs for feedback status changes
- Add CSV export for admin dashboard
- Add Sentry or another error monitoring tool
- Queue OTP emails instead of sending them during the request
- Improve admin management beyond a single env-based admin

## 10. Interview Questions and Answers

## Q1. Explain the architecture of your project.

This is a full-stack Next.js application. The frontend pages and backend API routes are in the same codebase. Pages are organized using route groups such as public, auth, and admin. Business logic is separated into service files under `src/lib/services`. Validation is centralized using Zod schemas under `src/lib/validations`. Prisma handles the PostgreSQL database, and NextAuth handles authentication.

## Q2. Why did you choose Next.js?

Next.js was chosen because it supports both frontend and backend development in one project. It reduces the need for a separate Express backend and avoids extra complexity like CORS, duplicate validation types, and multiple deployments.

## Q3. Why did you choose PostgreSQL?

PostgreSQL is a good fit because the project needs analytics queries such as grouping, filtering, counting, and averaging feedback data. These are strong use cases for SQL databases.

## Q4. Why did you use Prisma?

Prisma gives type-safe database access and keeps the database schema clearly defined in one file. It makes database operations easier and safer compared to writing raw SQL everywhere.

## Q5. Why did you use Zod?

Zod allows the same validation schema to be shared between the frontend form and backend API route. This prevents validation mismatch between client and server.

## Q6. Why did you use React Hook Form?

React Hook Form simplifies form handling and works well with Zod. It manages errors, submission state, and validation cleanly without too much manual state management.

## Q7. How is authentication handled?

Authentication is handled with NextAuth. It supports credentials login and optional Google login. The session uses JWT strategy, and the user's role is stored in the token so protected routes can check permissions.

## Q8. How is authorization handled?

Authorization is handled in `src/proxy.ts` and also inside API routes. The proxy protects routes like `/feedback`, `/dashboard`, and `/api/analytics`. Admin-only APIs also check whether the logged-in user has the `ADMIN` role.

## Q9. Why is feedback submission behind login?

Feedback is behind login to reduce spam and keep dashboard analytics trustworthy. If anyone could submit unlimited anonymous feedback, the analytics could be polluted. The app still allows users to hide their name and email from the submitted feedback.

## Q10. How does OTP verification work?

When a user registers, the app generates a 6-digit OTP code. The code is hashed using bcrypt and stored with an expiry time. The plain code is sent by email. When the user enters the code, the server compares it with the stored hash. If it matches, the user's email is marked as verified.

## Q11. What happens if Resend is not configured?

If the Resend API key is not configured, the OTP code is logged in the server console. This allows the verification flow to be tested locally without sending real emails.

## Q12. How does the dashboard get analytics?

The dashboard calls the analytics service. The service queries feedback data through Prisma and calculates totals, averages, category distribution, product distribution, and daily trend data.

## Q13. Why are route handlers kept thin?

Route handlers mainly parse requests, check auth, validate input, call services, and return responses. The actual business logic is kept in service files. This makes the code easier to test and maintain.

## Q14. How is rate limiting implemented?

Rate limiting is implemented using Upstash Redis. It uses a sliding window limit to restrict repeated requests from the same IP address. This is better than in-memory rate limiting for serverless deployments.

## Q15. What testing is included?

The project uses Vitest for unit tests. The tests focus on service-layer logic like feedback creation, feedback listing, and analytics trend generation. Prisma is mocked so tests can run without a real database.

## Q16. What are the main weaknesses of the project?

The main weaknesses are lack of end-to-end tests, no analytics caching, limited admin management, no audit trail for status changes, and potentially slow search at high data volume.

## Q17. What would break first at large scale?

The analytics dashboard would likely become the bottleneck because it performs multiple aggregation queries and trend calculations. Search could also become slow because text search currently uses contains-style filtering.

## Q18. How would you improve scalability?

I would cache analytics results, add better database indexes, move trend grouping into SQL, add text-search indexes, and monitor slow queries. I would also add background jobs for email sending.

## Q19. How would you make the project more production-ready?

I would add Playwright end-to-end tests, Sentry monitoring, proper migrations, audit logging, better admin management, analytics caching, and stronger observability around API errors and database performance.

## Q20. How should you honestly answer if asked whether AI built the project?

A good answer is:

I used AI heavily as a development assistant to generate and iterate on the implementation. My focus was understanding the architecture, reviewing the decisions, testing the flows, and being able to explain the trade-offs. I can walk through the codebase, explain how data moves through it, and discuss what I would improve.

This answer is honest and still shows ownership of the project.

## 11. Short Interview Pitch

This is a full-stack customer feedback platform built with Next.js, TypeScript, Prisma, PostgreSQL, and NextAuth. Users can register, verify their email, and submit feedback. Admins can view a protected dashboard with KPIs, charts, filters, search, pagination, and status updates.

The architecture separates UI, API routes, business logic, validation, and database access. Business logic is kept in service files so it can be tested independently. Zod is used for shared validation between client and server, Prisma provides type-safe database access, and PostgreSQL supports the analytics-heavy dashboard.

The main trade-off is that the project is optimized for a small assignment or MVP. For production, I would add end-to-end tests, analytics caching, better search indexes, monitoring, audit logs, and stronger admin management.
