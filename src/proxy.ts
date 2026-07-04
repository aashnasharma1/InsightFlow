import { auth } from "@/lib/auth";

/**
 * Route gating (Next.js 16 proxy, successor to middleware.ts):
 *  - /feedback         → any authenticated user (feedback is gated by product
 *                        decision — see DECISIONS.md)
 *  - /dashboard        → ADMIN role only (signed-in non-admins → /feedback)
 *  - /api/analytics    → ADMIN role only
 *
 * GET/PATCH /api/feedback share a path with the user-facing POST, so those
 * handlers enforce their own role checks (see the route files). /login,
 * /register, /, and /api/health stay public.
 */
export default auth((req) => {
  const { pathname, origin } = req.nextUrl;

  if (!req.auth) {
    if (pathname.startsWith("/api/")) {
      return Response.json(
        { success: false, message: "Unauthorized" },
        { status: 401 },
      );
    }
    const url = new URL("/login", origin);
    url.searchParams.set("callbackUrl", pathname);
    return Response.redirect(url);
  }

  const isAdminSurface =
    pathname.startsWith("/dashboard") || pathname.startsWith("/api/analytics");

  if (isAdminSurface && req.auth.user?.role !== "ADMIN") {
    if (pathname.startsWith("/api/")) {
      return Response.json(
        { success: false, message: "Forbidden" },
        { status: 403 },
      );
    }
    return Response.redirect(new URL("/feedback", origin));
  }
});

export const config = {
  matcher: ["/dashboard/:path*", "/feedback/:path*", "/api/analytics/:path*"],
};
