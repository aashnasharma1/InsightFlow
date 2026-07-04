import { auth } from "@/lib/auth";

/**
 * Protects the admin surface. `POST /api/feedback` and `GET /api/health` stay
 * public; everything matched below requires a valid admin session.
 *
 * Note: `GET /api/feedback` and `PATCH /api/feedback/:id` are admin-only but
 * `POST /api/feedback` is public — since they share a path, those handlers
 * enforce auth themselves (see the route files). The matcher here guards the
 * unambiguously-admin surfaces.
 *
 * Named `proxy.ts` per the Next.js 16 convention (successor to middleware.ts).
 */
export default auth((req) => {
  if (!req.auth && !req.nextUrl.pathname.startsWith("/login")) {
    const url = new URL("/login", req.nextUrl.origin);
    url.searchParams.set("callbackUrl", req.nextUrl.pathname);
    return Response.redirect(url);
  }
});

export const config = {
  matcher: ["/dashboard/:path*", "/api/analytics/:path*"],
};
