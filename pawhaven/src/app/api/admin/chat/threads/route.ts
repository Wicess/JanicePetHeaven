import { NextResponse } from "next/server";
import { z } from "zod";
import { db } from "@/lib/db";
import { deleteThreads, isChatUnavailable } from "@/lib/chat/core";
import { requireChatAdmin } from "@/lib/chat/admin-guard";
import { staffTopic } from "@/lib/chat/live-topic";

/**
 * The inbox list. Fetched when the inbox opens, when the silent staff topic is
 * pinged (a customer wrote or read a reply), when the operator comes back to
 * the tab, and — only while the live stream is down — on a slow fallback
 * timer. Never on a timer while the stream is up.
 */
export async function GET(request: Request) {
  const guard = await requireChatAdmin();
  if (!guard.ok) return guard.response;

  const params = new URL(request.url).searchParams;
  const filter = params.get("filter") === "closed" ? "closed" : params.get("filter") === "all" ? "all" : "open";
  const q = params.get("q")?.trim().slice(0, 100) ?? "";

  try {
    const threads = await db.supportThread.findMany({
      where: {
        messages: { some: {} },
        ...(filter === "open" ? { isOpen: true } : filter === "closed" ? { isOpen: false } : {}),
        ...(q.length >= 2
          ? {
              OR: [
                { displayName: { contains: q, mode: "insensitive" as const } },
                { email: { contains: q, mode: "insensitive" as const } },
                { publicId: { contains: q.toUpperCase() } },
                { messages: { some: { body: { contains: q, mode: "insensitive" as const }, deletedAt: null } } },
              ],
            }
          : {}),
      },
      orderBy: { lastMessageAt: "desc" },
      take: 100,
      select: {
        id: true,
        publicId: true,
        displayName: true,
        email: true,
        isOpen: true,
        lastMessageAt: true,
        lastMessageText: true,
        lastSender: true,
        unreadForAdmin: true,
      },
    });
    // The badge counts every open conversation, not only the filtered page.
    const total = await db.supportThread.aggregate({ _sum: { unreadForAdmin: true } });

    return NextResponse.json(
      {
        threads: threads.map((t) => ({
          id: t.id,
          publicId: t.publicId,
          displayName: t.displayName ?? t.email ?? t.publicId ?? "Visitor",
          email: t.email,
          isOpen: t.isOpen,
          lastMessageAt: t.lastMessageAt.toISOString(),
          lastMessageText: t.lastMessageText,
          lastSender: t.lastSender,
          unread: t.unreadForAdmin,
        })),
        totalUnread: total._sum.unreadForAdmin ?? 0,
        topic: staffTopic(),
      },
      { headers: { "Cache-Control": "no-store" } },
    );
  } catch (error) {
    if (isChatUnavailable(error)) {
      return NextResponse.json({ unavailable: true }, { status: 503 });
    }
    console.error("[chat] inbox list failed", error);
    return NextResponse.json({ error: "Could not load the inbox." }, { status: 500 });
  }
}

const bulkSchema = z.object({ ids: z.array(z.string().min(1).max(60)).min(1).max(100) });

/** Bulk delete. Each transcript is kept in the AuditLog first. Admin only. */
export async function DELETE(request: Request) {
  const guard = await requireChatAdmin("entity:delete");
  if (!guard.ok) return guard.response;
  const parsed = bulkSchema.safeParse(await request.json().catch(() => null));
  if (!parsed.success) return NextResponse.json({ ok: false, error: "Invalid request." }, { status: 400 });
  try {
    const deleted = await deleteThreads(parsed.data.ids, guard.user.id);
    return NextResponse.json({ ok: true, deleted });
  } catch (error) {
    console.error("[chat] bulk delete failed", error);
    return NextResponse.json({ ok: false, error: "That did not work." }, { status: 500 });
  }
}
