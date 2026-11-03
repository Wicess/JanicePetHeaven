import { NextResponse } from "next/server";
import { db } from "@/lib/db";
import { requireChatAdmin } from "@/lib/chat/admin-guard";
import { getChatObject } from "@/lib/chat/storage";

/**
 * Open a photo from a conversation, as the team. The key is read from the
 * database by message AND thread, never taken from the request, and streamed
 * through here — no storage URL leaves the server.
 */
export async function GET(
  request: Request,
  { params }: { params: Promise<{ id: string; messageId: string }> },
) {
  const guard = await requireChatAdmin();
  if (!guard.ok) return guard.response;
  const { id, messageId } = await params;

  const message = await db.supportMessage.findFirst({
    where: { id: messageId, threadId: id },
    select: { attachmentKey: true, attachmentType: true, attachmentName: true },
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
      "Cache-Control": "private, max-age=86400",
      "X-Content-Type-Options": "nosniff",
      "Referrer-Policy": "no-referrer",
    },
  });
}
