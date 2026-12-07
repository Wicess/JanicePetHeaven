import "server-only";
import { NextResponse } from "next/server";
import { z } from "zod";
import { db } from "@/lib/db";
import { checkRateLimit } from "@/lib/security";
import {
  clientIp,
  currentCustomer,
  ensureThread,
  findCustomerThread,
  isBlocked,
  lastCustomerMessageAt,
  postMessage,
  visitorId,
} from "@/lib/chat/core";
import { getKnownEmail } from "@/lib/chat/known-email";
import { alertOperator } from "@/lib/chat/notify";
import { shouldAlertOperator } from "@/lib/chat/rules";
import { WELCOME_MESSAGE } from "@/lib/chat/welcome";

/**
 * The shared front half of a customer's send and photo upload: the IP block,
 * the rate limit, the email-before-the-first-message rule, and the thread.
 * Then, after the message is written, the acknowledgement and the alert.
 */

export const emailField = z.string().trim().toLowerCase().email().max(320);

type Gate =
  | { ok: false; response: NextResponse }
  | {
      ok: true;
      ip: string | null;
      thread: Awaited<ReturnType<typeof ensureThread>>;
      wasWaiting: boolean;
      previousCustomerAt: Date | null;
    };

export async function openCustomerSend(input: {
  readonly typedEmail: string | null;
  readonly name?: string | null;
  /** Rate-limit bucket: "send" (20 a minute) or "upload" (10 per 10 minutes). */
  readonly kind: "send" | "upload";
}): Promise<Gate> {
  const ip = await clientIp();
  if (await isBlocked(ip)) {
    // Deliberately bland: telling a blocked sender invites them to change IP.
    return {
      ok: false,
      response: NextResponse.json({ ok: false, error: "Could not send that message." }, { status: 403 }),
    };
  }

  const visitor = await visitorId(true);
  if (!visitor) {
    return {
      ok: false,
      response: NextResponse.json({ ok: false, error: "Could not start a conversation." }, { status: 500 }),
    };
  }

  const limit =
    input.kind === "send"
      ? await checkRateLimit(`chat-send:${visitor}:${ip ?? ""}`, 20, "1m")
      : await checkRateLimit(`chat-upload:${visitor}:${ip ?? ""}`, 10, "10m");
  if (!limit.ok) {
    return {
      ok: false,
      response: NextResponse.json(
        { ok: false, error: "That is a lot of messages at once — give it a moment." },
        { status: 429 },
      ),
    };
  }

  // A signed-in buyer's thread may live under their account (another device),
  // so resolve the existing one the same way the read paths do before deciding
  // whether we still need an email and before touching it.
  const customer = await currentCustomer();

  // An email before the first word: a conversation the team cannot answer
  // once the visitor closes the tab is one that never finishes.
  const existing = await findCustomerThread(visitor, customer);
  const known = existing?.email ? null : await getKnownEmail();
  if (!existing?.email && !input.typedEmail && !known) {
    return {
      ok: false,
      response: NextResponse.json(
        { ok: false, error: "Enter your email to start the chat.", needsEmail: true },
        { status: 422 },
      ),
    };
  }

  const thread = await ensureThread({
    visitor,
    email: input.typedEmail ?? known,
    name: input.name ?? null,
    customer,
  });
  // Read BEFORE writing: an alert fires when the thread goes from nothing
  // waiting to something waiting, or after five quiet minutes.
  const wasWaiting = thread.unreadForAdmin > 0;
  const previousCustomerAt = await lastCustomerMessageAt(thread.id);
  return { ok: true, ip, thread, wasWaiting, previousCustomerAt };
}

export async function afterCustomerSend(input: {
  readonly thread: { id: string; publicId: string | null; displayName: string | null; email: string | null };
  readonly wasWaiting: boolean;
  readonly previousCustomerAt: Date | null;
  readonly preview: string;
  readonly photo: boolean;
}): Promise<void> {
  // The acknowledgement, once, guarded by "has the team ever spoken here".
  const teamHasSpoken = await db.supportMessage.count({
    where: { threadId: input.thread.id, fromCustomer: false },
  });
  if (teamHasSpoken === 0) {
    await postMessage({
      threadId: input.thread.id,
      fromCustomer: false,
      body: WELCOME_MESSAGE,
      isSystem: true,
    }).catch(() => {
      // A missing acknowledgement must never cost the customer their message.
    });
  }

  if (
    shouldAlertOperator({
      hasAttachment: input.photo,
      wasWaiting: input.wasWaiting,
      previousCustomerAt: input.previousCustomerAt,
    })
  ) {
    alertOperator({
      threadId: input.thread.id,
      publicId: input.thread.publicId ?? "JP-?",
      displayName: input.thread.displayName ?? "Visitor",
      email: input.thread.email,
      preview: input.preview,
      photo: input.photo,
    });
  }
}
