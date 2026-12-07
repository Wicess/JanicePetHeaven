import { NextResponse, type NextRequest } from "next/server";
import {
  ADMIN_SESSION_DAYS,
  SESSION_COOKIE,
  sessionCookieOptions,
} from "@/lib/session-policy";

const COOKIE_NAME = SESSION_COOKIE;

/** Customer area — bounces to the passwordless customer sign-in. */
const CUSTOMER_PREFIXES = ["/account"];
/**
 * Inside the customer area but must stay reachable while signed OUT: the
 * "access your account" magic link opens the session itself (it verifies the
 * signed token, then creates the session — src/app/account/access/route.ts).
 * Bouncing it to sign-in would mean the link could never work on a new device,
 * which is the whole reason it exists.
 */
const CUSTOMER_OPEN = ["/account/access"];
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
  const isCustomerArea =
    matches(pathname, CUSTOMER_PREFIXES) && !matches(pathname, CUSTOMER_OPEN);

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
  const response = NextResponse.next({ request: { headers: requestHeaders } });

  // Keep a device that uses the admin signed in: re-issue the cookie with a
  // fresh 90-day Max-Age on admin page loads. This extends only how long the
  // browser keeps the cookie — the session row is still the credential, and
  // getSession() renews or rejects it (lib/session-policy.ts). Page loads only:
  // sign-out is a POST server action that clears this cookie itself, and
  // re-issuing it alongside could undo the sign-out.
  if (isAdminArea && request.method === "GET") {
    const token = request.cookies.get(COOKIE_NAME)?.value;
    if (token) {
      response.cookies.set(
        COOKIE_NAME,
        token,
        sessionCookieOptions(ADMIN_SESSION_DAYS * 24 * 60 * 60),
      );
    }
  }
  return response;
}

export const config = {
  // /admin-login is deliberately absent: it must stay reachable while signed
  // out, and it is a sibling of /admin rather than a child, so it never
  // matches /admin/:path* anyway.
  matcher: ["/account/:path*", "/admin/:path*"],
};
