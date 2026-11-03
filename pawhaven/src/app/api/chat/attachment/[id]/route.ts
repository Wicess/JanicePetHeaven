import { NextResponse } from "next/server";
import { db } from "@/lib/db";
import { findThread, visitorId } from "@/lib/chat/core";
import { getChatObject } from "@/lib/chat/storage";

/**
 * Open a photo from the customer's OWN conversation.
 *
 * Ownership is the whole check: the message must belong to the thread this
 * visitor cookie resolves to. The key is read from the database, never taken
 * from the request, and the bytes are streamed through this route — no
 * storage URL is ever handed to the browser.
 */
export async function GET(request: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  try {
    const thread = await findThread(await visitorId(false));
    if (!thread) return new NextResponse("Not found", { status: 404 });

    const message = await db.supportMessage.findFirst({
      where: { id, threadId: thread.id, deletedAt: null },
      select: { attachmentKey: true, attachmentName: true, attachmentType: true },
    });
    if (!message?.attachmentKey) return new NextResponse("Not found", { status: 404 });

    const object = await getChatObject(message.attachmentKey);
    if (!object) return new NextResponse("Not found", { status: 404 });

    const download = new URL(request.url).searchParams.get("download") === "1";
    const name = (message.attachmentName ?? "photo.webp").replace(/["\\\r\n]/g, "");
    return new NextResponse(object.body, {
      headers: {
        "Content-Type": message.attachmentType ?? object.contentType ?? "application/octet-stream",
        ...(download ? { "Content-Disposition": `attachment; filename="${name}"` } : {}),
        // A stored photo never changes; the browser may keep it, nobody else may.
        "Cache-Control": "private, max-age=86400",
        "X-Content-Type-Options": "nosniff",
        "Referrer-Policy": "no-referrer",
      },
    });
  } catch {
    return new NextResponse("Not found", { status: 404 });
  }
}
