import "server-only";
import { createHmac } from "node:crypto";
import { after } from "next/server";

/**
 * Live-chat "wake up" topics on ntfy.sh, so a browser learns about a new
 * message the moment it is written instead of polling the database for it.
 *
 * The cost rule: Neon only suspends after ~5 minutes with ZERO queries, and
 * the owner keeps it on the free plan. So a browser holds one EventSource to
 * ntfy.sh (free, on nobody's bill) and asks the database only when a ping says
 * something changed.
 *
 * A ping carries NO content — no text, no name, not even which message.
 * ntfy.sh topics are public to anyone who knows the name, so the name is the
 * secret: an HMAC of the thread id under a server secret that already exists
 * (CRON_SECRET when set, else DATABASE_URL — always present, never sent to a
 * browser). Nothing is stored, and a topic cannot be derived from anything a
 * visitor sees. Even a leaked topic reveals only "something happened"; the
 * messages are still read through the cookie-checked routes.
 *
 *   · thread topic — one per conversation, pinged when the TEAM writes, edits
 *                    or removes a message, or reads the customer's. The
 *                    customer's browser listens.
 *   · staff topic  — one for the inbox, pinged when a CUSTOMER writes or reads
 *                    a reply. The admin inbox listens. Silent: it is not the
 *                    owner's phone topic.
 */

/** Always the public server: the browser subscribes there, with no token. */
export const LIVE_SERVER = "https://ntfy.sh";

function secret(): string | null {
  const key = process.env.CRON_SECRET || process.env.DATABASE_URL;
  if (key) return key;
  // Never derive public topics from a secret that is in the source code.
  return process.env.NODE_ENV === "production" ? null : "pbh-dev-only-live-topic";
}

function derive(prefix: string, label: string): string | null {
  const key = secret();
  if (!key) return null;
  // 40 hex chars = 160 bits; ntfy allows [-_A-Za-z0-9]{1,64}.
  const digest = createHmac("sha256", key).update(label).digest("hex");
  return `${prefix}${digest.slice(0, 40)}`;
}

/** The customer's topic for one conversation, or null when unavailable. */
export function threadTopic(threadId: string | null | undefined): string | null {
  if (!threadId) return null;
  return derive("pbhl-", `chat-thread:${threadId}`);
}

/** The inbox's topic. Only ever sent to a signed-in admin. */
export function staffTopic(): string | null {
  return derive("pbhs-", "chat-staff");
}

/**
 * A content-free ping. `Cache: no` keeps ntfy.sh from storing it and
 * `Firebase: no` keeps it off Google's push relay: only an open tab needs it.
 * Never throws — a missed ping is caught up when the visitor returns.
 */
async function pingTopic(topic: string): Promise<void> {
  try {
    await fetch(`${LIVE_SERVER}/${encodeURIComponent(topic)}`, {
      method: "POST",
      headers: { Cache: "no", Firebase: "no" },
      body: "",
      signal: AbortSignal.timeout(4000),
    });
  } catch {
    // Ignored: the client catches up on return or on its fallback timer.
  }
}

/** Publish after the response is sent; never awaited by the caller. */
function schedulePing(topic: string | null): void {
  if (!topic) return;
  const run = () => pingTopic(topic);
  try {
    after(run);
  } catch {
    // Outside a request (a script): send now, still unawaited.
    void run();
  }
}

/** The team wrote, edited, removed or read something in this conversation. */
export function pingThread(threadId: string | null | undefined): void {
  schedulePing(threadTopic(threadId));
}

/** A customer wrote, or read the team's reply. */
export function pingStaff(): void {
  schedulePing(staffTopic());
}
