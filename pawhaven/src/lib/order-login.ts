import "server-only";
import { createHmac, timingSafeEqual } from "node:crypto";
import { KENNEL } from "@/lib/kennel";

/**
 * One-click "access your account" magic link for buyers.
 *
 * The public account is passwordless by design (lib/auth.ts, /sign-in): a buyer
 * proves who they are only by the email they already gave us. This link carries
 * the SAME trust, HMAC-signed so the value can't be edited to impersonate
 * another buyer, and short-lived so a forwarded email eventually stops working.
 *
 * When ACCOUNT_LINK_SECRET is not set we degrade gracefully to the ordinary
 * passwordless sign-in, prefilled with the email — not one-click, but identical
 * access and no broken links. (Set ACCOUNT_LINK_SECRET in the environment to a
 * long random string to turn on true one-click links.)
 */

const TTL_MS = 1000 * 60 * 60 * 24 * 14; // 14 days — "come back to your order later".

function secret(): string | null {
  return process.env.ACCOUNT_LINK_SECRET?.trim() || null;
}

function site(): string {
  return KENNEL.siteUrl.replace(/\/$/, "");
}

function safePath(input: string): string {
  if (!input.startsWith("/") || input.startsWith("//")) return "/account";
  return input;
}

function sign(payload: string, key: string): string {
  return createHmac("sha256", key).update(payload).digest("base64url");
}

/**
 * The link to put in an email so the buyer lands straight in their account.
 * `redirectTo` is where they end up after the session opens (e.g. their order).
 */
export function accountAccessUrl(email: string, redirectTo = "/account"): string {
  const key = secret();
  const to = encodeURIComponent(safePath(redirectTo));
  const addr = email.trim().toLowerCase();
  if (!key) {
    return `${site()}/sign-in?email=${encodeURIComponent(addr)}&redirectTo=${to}`;
  }
  const payload = `${addr}|${Date.now() + TTL_MS}`;
  const token = `${Buffer.from(payload).toString("base64url")}.${sign(payload, key)}`;
  return `${site()}/account/access?token=${encodeURIComponent(token)}&redirectTo=${to}`;
}

export type AccessResult = { ok: true; email: string } | { ok: false };

/** Verify a token minted by accountAccessUrl. Fails closed. */
export function verifyAccountAccessToken(token: string): AccessResult {
  const key = secret();
  if (!key) return { ok: false };
  const [body, sig] = token.split(".");
  if (!body || !sig) return { ok: false };
  let payload: string;
  try {
    payload = Buffer.from(body, "base64url").toString("utf8");
  } catch {
    return { ok: false };
  }
  const expected = sign(payload, key);
  const given = Buffer.from(sig);
  const want = Buffer.from(expected);
  if (given.length !== want.length || !timingSafeEqual(given, want)) return { ok: false };
  const [email, expStr] = payload.split("|");
  const exp = Number(expStr);
  if (!email || !Number.isFinite(exp) || Date.now() > exp) return { ok: false };
  return { ok: true, email };
}
