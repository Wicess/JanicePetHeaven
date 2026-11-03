import { randomInt } from "node:crypto";

/**
 * Live chat — the pure rules (ported from Splash Republic's lib/chat/rules.ts).
 *
 * Everything that decides what a customer or the team sees, kept free of the
 * database, cookies and the clock so it can be tested on its own
 * (rules.test.ts).
 */

/** Longest message accepted. Generous for chat, bounded for the database. */
export const MAX_BODY = 4000;

/**
 * Crockford-ish alphabet: no I, L, O, U, 0 or 1, so a handle survives being
 * read aloud on a phone call or retyped from a screenshot.
 */
const ID_ALPHABET = "23456789ABCDEFGHJKMNPQRSTVWXYZ";

/**
 * A short, quotable handle — "PB-7K3M9". Every thread gets one, so even an
 * anonymous visitor has a stable name in the inbox and in an alert. It is not a
 * credential: a thread is found by the visitor cookie, never by this.
 */
export function newPublicId(): string {
  let out = "";
  for (let i = 0; i < 5; i++) out += ID_ALPHABET[randomInt(ID_ALPHABET.length)];
  return `PB-${out}`;
}

/**
 * The name the team sees. Best identity wins, degrading to the handle rather
 * than to "A visitor". An email's local part is title-cased, so
 * "james.okafor" reads as "James Okafor".
 */
export function deriveDisplayName(input: {
  readonly name?: string | null;
  readonly email?: string | null;
  readonly publicId?: string | null;
}): string {
  const given = (input.name ?? "").trim();
  if (given) return given.slice(0, 80);

  const email = (input.email ?? "").trim().toLowerCase();
  if (email.includes("@")) {
    const local = email.split("@")[0] ?? "";
    const words = local
      .replace(/[._\-+]+/g, " ")
      .replace(/\d+/g, " ")
      .trim()
      .split(/\s+/)
      .filter((w) => w.length > 1);
    if (words.length > 0) {
      return words
        .map((w) => w.charAt(0).toUpperCase() + w.slice(1))
        .join(" ")
        .slice(0, 80);
    }
    if (local) return local.slice(0, 80);
  }

  return input.publicId ?? "Visitor";
}

/**
 * Normalise a message body. `null` means there is nothing to send. Control
 * characters are stripped: they have no place in a chat and can corrupt the
 * ntfy headers an alert carries.
 */
export function cleanBody(raw: unknown): string | null {
  if (typeof raw !== "string") return null;
  const body = raw
    .replace(/\r\n?/g, "\n")
    .replace(/[\u0000-\u0008\u000b-\u001f\u007f]/g, "")
    .trim();
  if (!body) return null;
  return body.slice(0, MAX_BODY);
}

export function isRecent(
  at: Date | string | null | undefined,
  windowMs: number,
  now: number = Date.now(),
): boolean {
  if (!at) return false;
  const time = typeof at === "string" ? Date.parse(at) : at.getTime();
  return Number.isFinite(time) && now - time < windowMs;
}

/**
 * What a CUSTOMER may see of delivery: one tick, "we have it". Telling a buyer
 * the exact moment the team read their message and had not yet replied
 * creates pressure nobody can always answer. The team sees both ticks.
 */
export function customerVisibleReceipt(message: {
  readonly deliveredAt: Date | null;
}): "sent" | "delivered" {
  return message.deliveredAt ? "delivered" : "sent";
}

/** The line shown in the inbox list. */
export function previewLine(
  body: string,
  attachmentType?: string | null,
): string {
  const text = body.trim();
  if (text) return text.slice(0, 300);
  if (attachmentType) return "Photo attached";
  return "";
}

/**
 * Whether a customer's message rings the owner's phone (Splash's rule):
 *  - a photo ALWAYS rings;
 *  - text rings when nothing was already waiting;
 *  - and again once the customer has been quiet for five minutes.
 * A burst of typed lines rings once.
 */
export const REALERT_AFTER_MS = 5 * 60_000;

export function shouldAlertOperator(input: {
  readonly hasAttachment: boolean;
  readonly wasWaiting: boolean;
  /** The customer's previous message in this thread, before the new one. */
  readonly previousCustomerAt: Date | null;
  readonly now?: number;
}): boolean {
  if (input.hasAttachment) return true;
  if (!input.wasWaiting) return true;
  if (!input.previousCustomerAt) return true;
  return (
    (input.now ?? Date.now()) - input.previousCustomerAt.getTime() >=
    REALERT_AFTER_MS
  );
}

/**
 * Strip contact details out of text bound for an ntfy alert.
 *
 * ntfy.sh topics are readable by anyone who knows the name, and this site's
 * rule (src/lib/notify.ts) is that alerts never carry a full email address or
 * phone number. A customer often types exactly those into a chat, so they are
 * masked here; the full message is one tap away in the admin.
 */
export function redactContact(text: string): string {
  return text
    .replace(/[^\s@<>()]+@[^\s@<>()]+\.[a-z]{2,}/gi, "[email]")
    .replace(/[+(]*\d[\d\s().-]{6,}\d/g, "[number]");
}

/** `jane.doe@gmail.com` → `j***@gmail.com` (same shape as lib/notify.ts). */
export function maskEmail(email: string): string {
  const [user, domain] = email.split("@");
  return domain ? `${(user ?? "").slice(0, 1)}***@${domain}` : "***";
}
