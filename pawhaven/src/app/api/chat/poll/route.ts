import { NextResponse } from "next/server";
import { db } from "@/lib/db";
import {
  customerViewing,
  isChatUnavailable,
  markDelivered,
  resolveCustomerThread,
} from "@/lib/chat/core";
import { getKnownEmail } from "@/lib/chat/known-email";
import { threadTopic } from "@/lib/chat/live-topic";
import { forCustomer } from "@/lib/chat/serialize";
import { chatStorageConfigured } from "@/lib/chat/storage";

/**
 * The customer's view of their conversation.
 *
 * Called ONLY when there is a reason: the panel opening, a ping on the
 * conversation's ntfy topic, a return to the tab, or — only while the live
 * stream is unavailable — a slow fallback timer. Never on a timer while the
 * stream is up (components/chat/live-channel.ts).
 *
 * Never creates a thread or a cookie: reading must not mint one.
 */

const PAGE = 60;
const NO_STORE = { "Cache-Control": "no-store" };

export async function GET(request: Request) {
  try {
    // Resolved by the browser cookie and, for a verified account, by account
    // id too — so a returning buyer sees this conversation on another device.
    const { thread } = await resolveCustomerThread();
    const attachments = chatStorageConfigured();

    if (!thread) {
      const known = await getKnownEmail();
      return NextResponse.json(
        { messages: [], publicId: null, hasEmail: Boolean(known), topic: null, attachments },
        { headers: NO_STORE },
      );
    }

    const params = new URL(request.url).searchParams;
    const sinceRaw = params.get("since");
    const since = sinceRaw ? new Date(sinceRaw) : null;
    const incremental = since && !Number.isNaN(since.getTime()) ? since : null;
    const open = params.get("open") === "1";

    // New messages, AND older ones the team has since corrected or removed.
    const rows = await db.supportMessage.findMany({
      where: {
        threadId: thread.id,
        ...(incremental
          ? {
              OR: [
                { createdAt: { gt: incremental } },
                { editedAt: { gt: incremental } },
                { deletedAt: { gt: incremental } },
              ],
            }
          : {}),
      },
      orderBy: { createdAt: incremental ? "asc" : "desc" },
      take: PAGE,
    });
    const ordered = incremental ? rows : rows.reverse();
    const messages = ordered
      .filter((m) => !incremental || m.createdAt > incremental)
      .map(forCustomer);
    const changes = incremental
      ? ordered.filter((m) => m.createdAt <= incremental).map(forCustomer)
      : [];

    // Receipts, best-effort: only an OPEN panel counts as read.
    try {
      if (open) await customerViewing(thread);
      else if (thread.unreadForCustomer > 0) await markDelivered(thread.id, "CUSTOMER");
    } catch {
      // Stamped again by the next fetch.
    }

    // Ticks on messages the customer already holds (theirs, recent).
    const receipts = incremental
      ? (
          await db.supportMessage.findMany({
            where: { threadId: thread.id, fromCustomer: true, deliveredAt: { not: null } },
            orderBy: { createdAt: "desc" },
            take: 30,
            select: { id: true },
          })
        ).map((r) => r.id)
      : [];

    const known = thread.email ? null : await getKnownEmail();
    return NextResponse.json(
      {
        messages,
        changes,
        receipts,
        publicId: thread.publicId,
        topic: threadTopic(thread.id),
        hasEmail: Boolean(thread.email || known),
        unread: open ? 0 : thread.unreadForCustomer,
        attachments,
      },
      { headers: NO_STORE },
    );
  } catch (error) {
    if (isChatUnavailable(error)) {
      return NextResponse.json({ unavailable: true }, { status: 503, headers: NO_STORE });
    }
    console.error("[chat] poll failed", error);
    return NextResponse.json({ error: "Could not load the chat." }, { status: 500, headers: NO_STORE });
  }
}
