/**
 * The live chat's anonymous visitor cookie: how a returning visitor finds
 * their conversation again.
 *
 * Separate from analytics' `pbh_vid`, which the page-view tracker owns. This
 * one is httpOnly, a random UUID and nothing else — and because it is what a
 * thread is found by, it is a bearer value: never render it, never put it in a
 * URL (the admin addresses threads by row id).
 */
export const VISITOR_COOKIE = "pbh_chat_vid";
export const VISITOR_MAX_AGE = 60 * 60 * 24 * 180;

/** An email this browser already gave the site (a form, a lead, the chat). */
export const KNOWN_EMAIL_COOKIE = "pbh_known_email";
export const KNOWN_EMAIL_MAX_AGE = 60 * 60 * 24 * 365;

const VISITOR_ID = /^[0-9a-f-]{36}$/i;

export function isVisitorId(value: string | null | undefined): value is string {
  return typeof value === "string" && VISITOR_ID.test(value);
}
