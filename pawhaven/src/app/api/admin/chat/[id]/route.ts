import { NextResponse } from "next/server";
import { z } from "zod";
import { db } from "@/lib/db";
import {
  deleteThreads,
  getChatCustomerDetails,
  isChatUnavailable,
  markRead,
  postMessage,
  refreshThreadSummary,
} from "@/lib/chat/core";
import { emailChatMessageToCustomer, emailReplyIfAway } from "@/lib/chat/contact-thread";
import { requireChatAdmin } from "@/lib/chat/admin-guard";
import { pingThread } from "@/lib/chat/live-topic";
import { cleanBody } from "@/lib/chat/rules";
import { forAdmin } from "@/lib/chat/serialize";

/**
 * One conversation, from the team's side.
 *
 * GET returns the messages with BOTH ticks and the customer's profile (their
 * leads and orders by the email they gave). Opening it marks it read, which
 * clears the badge and pings the customer's browser so their tick updates.
 *
 * POST is every team action: reply, edit, remove, close, reopen, block,
 * unblock. DELETE removes the whole conversation (transcript kept in the
 * AuditLog).
 */

const PAGE = 100;

export async function GET(request: Request, { params }: { params: Promise<{ id: string }> }) {
  const guard = await requireChatAdmin();
  if (!guard.ok) return guard.response;
  const { id } = await params;

  try {
    const thread = await db.supportThread.findUnique({ where: { id } });
    if (!thread) return NextResponse.json({ error: "Not found" }, { status: 404 });

    const sinceRaw = new URL(request.url).searchParams.get("since");
    const sinceDate = sinceRaw ? new Date(sinceRaw) : null;
    const since = sinceDate && !Number.isNaN(sinceDate.getTime()) ? sinceDate : null;

    const [rows, enquiries, orders, blocked, customer] = await Promise.all([
      db.supportMessage.findMany({
        where: { threadId: id, ...(since ? { createdAt: { gt: since } } : {}) },
        orderBy: { createdAt: since ? "asc" : "desc" },
        take: PAGE,
      }),
      // Matching on a typed email is fine HERE: it is shown to the team as a
      // lead to check, never used to grant anybody access to anything.
      !since && thread.email
        ? db.puppyEnquiry.findMany({
            where: { email: { equals: thread.email, mode: "insensitive" } },
            orderBy: { createdAt: "desc" },
            take: 5,
            select: { id: true, createdAt: true, handled: true, pet: { select: { name: true, breedPrimary: true } } },
          })
        : Promise.resolve([]),
      !since && thread.email
        ? db.order.findMany({
            where: { email: { equals: thread.email, mode: "insensitive" } },
            orderBy: { createdAt: "desc" },
            take: 5,
            select: { number: true, status: true, totalCents: true, createdAt: true },
          })
        : Promise.resolve([]),
      thread.lastIp ? db.blockedIp.findUnique({ where: { ip: thread.lastIp } }) : Promise.resolve(null),
      // The header customer card — only on a full load, never the ?since= polls.
      !since ? getChatCustomerDetails(thread) : Promise.resolve(null),
    ]);

    if (thread.unreadForAdmin > 0) {
      await markRead(id, "ADMIN").catch((error) => console.warn("[chat] mark-read failed", error));
    }

    // Tick movement and edits on the team's own recent replies.
    const receipts = since
      ? await db.supportMessage.findMany({
          where: { threadId: id, fromCustomer: false, isSystem: false },
          orderBy: { createdAt: "desc" },
          take: 30,
          select: { id: true, body: true, deliveredAt: true, readAt: true, editedAt: true, deletedAt: true },
        })
      : [];

    return NextResponse.json(
      {
        messages: (since ? rows : rows.reverse()).map(forAdmin),
        receipts: receipts.map((r) => ({
          id: r.id,
          body: r.deletedAt ? "" : r.body,
          deliveredAt: r.deliveredAt?.toISOString() ?? null,
          readAt: r.readAt?.toISOString() ?? null,
          edited: Boolean(r.editedAt),
          deleted: Boolean(r.deletedAt),
        })),
        profile: {
          id: thread.id,
          publicId: thread.publicId,
          displayName: thread.displayName ?? thread.email ?? thread.publicId ?? "Visitor",
          email: thread.email,
          isOpen: thread.isOpen,
          firstSeen: thread.createdAt.toISOString(),
          customerLastSeenAt: thread.customerLastSeenAt?.toISOString() ?? null,
          hasIp: Boolean(thread.lastIp),
          blocked: Boolean(blocked),
          ...(since
            ? {}
            : {
                customer,
                enquiries: enquiries.map((e) => ({
                  id: e.id,
                  pet: e.pet ? `${e.pet.name} (${e.pet.breedPrimary})` : "A puppy",
                  handled: e.handled,
                  createdAt: e.createdAt.toISOString(),
                })),
                orders: orders.map((o) => ({
                  number: o.number,
                  status: o.status,
                  totalCents: o.totalCents,
                  createdAt: o.createdAt.toISOString(),
                })),
              }),
        },
      },
      { headers: { "Cache-Control": "no-store" } },
    );
  } catch (error) {
    if (isChatUnavailable(error)) return NextResponse.json({ unavailable: true }, { status: 503 });
    console.error("[chat] thread load failed", error);
    return NextResponse.json({ error: "Could not load the conversation." }, { status: 500 });
  }
}

const actionSchema = z.discriminatedUnion("action", [
  z.object({ action: z.literal("reply"), body: z.string().max(8000) }),
  z.object({ action: z.literal("edit"), messageId: z.string().min(1).max(60), body: z.string().max(8000) }),
  z.object({ action: z.literal("delete"), messageId: z.string().min(1).max(60) }),
  z.object({ action: z.literal("email-message"), messageId: z.string().min(1).max(60) }),
  z.object({ action: z.literal("close") }),
  z.object({ action: z.literal("reopen") }),
  z.object({ action: z.literal("block"), reason: z.string().max(300).optional() }),
  z.object({ action: z.literal("unblock") }),
]);

function audit(actorId: string, action: string, entity: string, entityId: string, metadata: object) {
  return db.auditLog.create({ data: { actorId, action, entity, entityId, metadata } });
}

export async function POST(request: Request, { params }: { params: Promise<{ id: string }> }) {
  const guard = await requireChatAdmin("transaction:write");
  if (!guard.ok) return guard.response;
  const { user } = guard;
  const { id } = await params;

  const parsed = actionSchema.safeParse(await request.json().catch(() => null));
  if (!parsed.success) return NextResponse.json({ ok: false, error: "Invalid request." }, { status: 400 });
  const input = parsed.data;

  try {
    const thread = await db.supportThread.findUnique({ where: { id } });
    if (!thread) return NextResponse.json({ ok: false, error: "Not found." }, { status: 404 });

    switch (input.action) {
      case "reply": {
        const body = cleanBody(input.body);
        if (!body) return NextResponse.json({ ok: false, error: "Type a reply first." }, { status: 422 });
        const message = await postMessage({
          threadId: id,
          fromCustomer: false,
          body,
          authorName: user.name || user.email,
        });
        // Not in the chat right now (a contact-form sender, or a visitor who
        // left): the reply goes to their email as well.
        const emailed = await emailReplyIfAway(thread, body);
        return NextResponse.json({ ok: true, message: forAdmin(message), emailed });
      }

      case "close":
      case "reopen": {
        await db.supportThread.update({ where: { id }, data: { isOpen: input.action === "reopen" } });
        return NextResponse.json({ ok: true });
      }

      case "block": {
        if (!thread.lastIp) {
          return NextResponse.json(
            { ok: false, error: "No IP recorded for this visitor yet." },
            { status: 409 },
          );
        }
        const reason = input.reason?.trim() || null;
        await db.blockedIp.upsert({
          where: { ip: thread.lastIp },
          create: { ip: thread.lastIp, reason, threadId: thread.id, publicId: thread.publicId, createdBy: user.email },
          update: { reason, createdBy: user.email },
        });
        await db.supportThread.update({ where: { id }, data: { isOpen: false } });
        await audit(user.id, "chat.block", "SupportThread", id, { publicId: thread.publicId, reason });
        return NextResponse.json({ ok: true });
      }

      case "unblock": {
        if (thread.lastIp) {
          await db.blockedIp.deleteMany({ where: { ip: thread.lastIp } });
          await audit(user.id, "chat.unblock", "SupportThread", id, { publicId: thread.publicId });
        }
        return NextResponse.json({ ok: true });
      }

      case "email-message": {
        // Forward one of the TEAM's own messages to the address on the thread.
        if (!thread.email) {
          return NextResponse.json(
            { ok: false, error: "This conversation has no email address to send to." },
            { status: 422 },
          );
        }
        const message = await db.supportMessage.findFirst({
          where: { id: input.messageId, threadId: id, fromCustomer: false, isSystem: false, deletedAt: null },
          select: { id: true, body: true },
        });
        if (!message) return NextResponse.json({ ok: false, error: "Not found." }, { status: 404 });
        if (!message.body.trim()) {
          return NextResponse.json({ ok: false, error: "There is no text in this message to email." }, { status: 422 });
        }
        const sent = await emailChatMessageToCustomer({
          to: thread.email,
          body: message.body,
          customerName: thread.name,
        });
        if (!sent) {
          return NextResponse.json(
            { ok: false, error: "The email could not be sent. Check the mail settings and try again." },
            { status: 502 },
          );
        }
        await audit(user.id, "chat.email-message", "SupportMessage", message.id, { to: thread.email });
        return NextResponse.json({ ok: true, to: thread.email });
      }

      case "edit":
      case "delete": {
        // Only what the TEAM said. A customer's words are theirs and stay.
        const message = await db.supportMessage.findFirst({
          where: { id: input.messageId, threadId: id, fromCustomer: false, isSystem: false, deletedAt: null },
          select: { id: true, body: true, attachmentName: true },
        });
        if (!message) return NextResponse.json({ ok: false, error: "Not found." }, { status: 404 });

        if (input.action === "edit") {
          const body = cleanBody(input.body);
          if (!body) return NextResponse.json({ ok: false, error: "A message cannot be empty." }, { status: 422 });
          const updated = await db.supportMessage.update({
            where: { id: message.id },
            data: { body, editedAt: new Date() },
          });
          await refreshThreadSummary(id);
          pingThread(id);
          await audit(user.id, "chat.edit", "SupportMessage", message.id, { before: message.body, after: body });
          return NextResponse.json({ ok: true, message: forAdmin(updated) });
        }

        await db.supportMessage.update({ where: { id: message.id }, data: { deletedAt: new Date() } });
        await refreshThreadSummary(id);
        pingThread(id);
        await audit(user.id, "chat.remove", "SupportMessage", message.id, {
          body: message.body,
          attachment: message.attachmentName,
        });
        return NextResponse.json({ ok: true });
      }
    }
  } catch (error) {
    console.error("[chat] admin action failed", input.action, error);
    return NextResponse.json({ ok: false, error: "That did not work. Please try again." }, { status: 500 });
  }
}

export async function DELETE(_request: Request, { params }: { params: Promise<{ id: string }> }) {
  const guard = await requireChatAdmin("entity:delete");
  if (!guard.ok) return guard.response;
  const { id } = await params;
  try {
    const deleted = await deleteThreads([id], guard.user.id);
    if (deleted === 0) return NextResponse.json({ ok: false, error: "Not found." }, { status: 404 });
    return NextResponse.json({ ok: true });
  } catch (error) {
    console.error("[chat] delete failed", error);
    return NextResponse.json({ ok: false, error: "That did not work." }, { status: 500 });
  }
}
