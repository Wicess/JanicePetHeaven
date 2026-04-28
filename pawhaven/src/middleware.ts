import { NextResponse, type NextRequest } from "next/server";

const COOKIE_NAME = "pawhaven_session";
const PROTECTED_PREFIXES = ["/account", "/admin"];

export function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl;
  const requiresAuth = PROTECTED_PREFIXES.some(
    (p) => pathname === p || pathname.startsWith(`${p}/`),
  );
  if (!requiresAuth) return NextResponse.next();

  const token = request.cookies.get(COOKIE_NAME)?.value;
  if (token) return NextResponse.next();

  // Full session validation happens in the server page; the middleware
  // only checks for cookie presence and short-circuits if it's missing.
  const url = request.nextUrl.clone();
  url.pathname = "/sign-in";
  url.search = `?redirectTo=${encodeURIComponent(pathname + request.nextUrl.search)}`;
  return NextResponse.redirect(url);
}

export const config = {
  matcher: ["/account/:path*", "/admin/:path*"],
};
