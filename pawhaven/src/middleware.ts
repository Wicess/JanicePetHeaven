import { NextResponse, type NextRequest } from "next/server";

const COOKIE_NAME = "pawhaven_session";

/** Customer area — bounces to the passwordless customer sign-in. */
const CUSTOMER_PREFIXES = ["/account"];
/** Operator area — bounces to the credentialed admin sign-in. */
const ADMIN_PREFIXES = ["/admin"];

const CUSTOMER_LOGIN = "/sign-in";
const ADMIN_LOGIN = "/admin-login";

function matches(pathname: string, prefixes: string[]) {
  return prefixes.some((p) => pathname === p || pathname.startsWith(`${p}/`));
}

/**
 * Layer 1 of three.
 *
 * This is a cheap bounce for anonymous traffic and nothing more. It checks that
 * a session cookie is *present* — it does not validate it and it does not read
 * a role, because the edge runtime here cannot reach the database. A forged
 * cookie gets past this layer by design; Layer 2 (the admin layout) and Layer 3
 * (`requireAdmin` / `requirePermission` in every action) are the authoritative
 * checks. Treating this as the guard is the classic way to ship an open admin.
 */
export function middleware(request: NextRequest) {
  const { pathname, search } = request.nextUrl;

  const isAdminArea = matches(pathname, ADMIN_PREFIXES);
  const isCustomerArea = matches(pathname, CUSTOMER_PREFIXES);

  if (isAdminArea || isCustomerArea) {
    const token = request.cookies.get(COOKIE_NAME)?.value;
    if (!token) {
      const url = request.nextUrl.clone();
      url.pathname = isAdminArea ? ADMIN_LOGIN : CUSTOMER_LOGIN;
      url.search = `?redirectTo=${encodeURIComponent(pathname + search)}`;
      return NextResponse.redirect(url);
    }
  }

  // Carried so server layouts can compute active-nav state without becoming
  // client components. Set on every matched request, authenticated or not.
  const requestHeaders = new Headers(request.headers);
  requestHeaders.set("x-pathname", pathname);
  return NextResponse.next({ request: { headers: requestHeaders } });
}

export const config = {
  // /admin-login is deliberately absent: it must stay reachable while signed
  // out, and it is a sibling of /admin rather than a child, so it never
  // matches /admin/:path* anyway.
  matcher: ["/account/:path*", "/admin/:path*"],
};
