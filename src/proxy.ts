import { NextRequest, NextResponse } from "next/server";
import { SESSION_COOKIE } from "@/lib/server/session";

/**
 * Guard for authenticated account routes (Next.js "proxy" convention).
 *
 * When a logged-out visitor hits a protected path, the proxy rewrites them to
 * /account/login while preserving the intended destination via the `next`
 * query param, e.g. /account/orders → /account/login?next=/account/orders.
 *
 * The proxy only checks for the presence of the session cookie — the
 * authoritative check (validity, expiry, user exists) happens server-side in
 * the /api/auth/me route used by AuthProvider and the protected pages.
 */

const PROTECTED_PREFIXES = ["/account/orders", "/account/addresses", "/account/details"];

// /account (landing page handles both states), /account/register and
// /account/forgot-password remain public.
export function proxy(request: NextRequest) {
  const { pathname } = request.nextUrl;

  const isProtected =
    PROTECTED_PREFIXES.some((p) => pathname === p || pathname.startsWith(`${p}/`));

  if (!isProtected) return NextResponse.next();

  const token = request.cookies.get(SESSION_COOKIE)?.value;
  if (token) return NextResponse.next();

  // Build login URL with the safe internal `next` destination.
  const loginUrl = request.nextUrl.clone();
  loginUrl.pathname = "/account/login";
  loginUrl.search = "";
  loginUrl.searchParams.set("next", pathname);

  return NextResponse.redirect(loginUrl);
}

export const config = {
  matcher: ["/account/orders/:path*", "/account/addresses/:path*", "/account/details/:path*"],
};