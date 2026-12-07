import { NextResponse, type NextRequest } from "next/server";
import { db } from "@/lib/db";
import { createSession } from "@/lib/auth";
import { isAdminRole } from "@/lib/permissions";
import { verifyAccountAccessToken } from "@/lib/order-login";
import { KENNEL } from "@/lib/kennel";

export const dynamic = "force-dynamic";

function safeRedirect(input: string | null): string {
  if (!input || !input.startsWith("/") || input.startsWith("//")) return "/account";
  return input;
}

/**
 * Consume an "access your account" magic link (lib/order-login.ts): verify the
 * signed token, open the buyer's passwordless session, and drop them where the
 * link pointed. Any failure falls through to the ordinary sign-in — never an
 * error page — and a staff/admin account is always sent to sign in properly
 * rather than handed a downgraded public session.
 */
export async function GET(req: NextRequest) {
  const site = KENNEL.siteUrl.replace(/\/$/, "");
  const redirectTo = safeRedirect(req.nextUrl.searchParams.get("redirectTo"));
  const signIn = `${site}/sign-in?redirectTo=${encodeURIComponent(redirectTo)}`;

  const verified = verifyAccountAccessToken(req.nextUrl.searchParams.get("token") ?? "");
  if (!verified.ok) return NextResponse.redirect(signIn);

  const user = await db.user.findUnique({
    where: { email: verified.email },
    select: { id: true, role: true, emailVerified: true },
  });
  if (!user || isAdminRole(user.role)) return NextResponse.redirect(signIn);

  // Opening this link is proof of control of the inbox it was sent to, so the
  // account is now verified. That — and only that — is what lets the buyer's
  // chat thread and invoice follow them to another device (lib/chat/core.ts).
  // Best-effort: a failed stamp must never block the session they came for.
  if (!user.emailVerified) {
    await db.user
      .update({ where: { id: user.id }, data: { emailVerified: new Date() } })
      .catch(() => {});
  }

  await createSession(user.id);
  return NextResponse.redirect(`${site}${redirectTo}`);
}
