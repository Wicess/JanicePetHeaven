import { randomBytes } from "node:crypto";
import { NextResponse } from "next/server";
import { db } from "@/lib/db";
import { postMessage } from "@/lib/chat/core";
import { requireChatAdmin } from "@/lib/chat/admin-guard";
import { photoName, preparePhoto } from "@/lib/chat/photo";
import { cleanBody } from "@/lib/chat/rules";
import { forAdmin } from "@/lib/chat/serialize";
import { chatKey, chatStorageConfigured, putChatObject } from "@/lib/chat/storage";

/** The team sends a photo. Same rules as the customer's upload; stored privately under the thread. */
export async function POST(request: Request, { params }: { params: Promise<{ id: string }> }) {
  const guard = await requireChatAdmin("transaction:write");
  if (!guard.ok) return guard.response;
  const { user } = guard;
  const { id } = await params;

  if (!chatStorageConfigured()) {
    return NextResponse.json({ ok: false, error: "Photo storage (R2) is not configured." }, { status: 503 });
  }

  const thread = await db.supportThread.findUnique({ where: { id }, select: { id: true } });
  if (!thread) return NextResponse.json({ ok: false, error: "Not found." }, { status: 404 });

  const form = await request.formData().catch(() => null);
  const file = form?.get("file");
  if (!(file instanceof File) || file.size === 0) {
    return NextResponse.json({ ok: false, error: "Choose a photo to send." }, { status: 422 });
  }
  const photo = await preparePhoto(new Uint8Array(await file.arrayBuffer()));
  if (!photo.ok) return NextResponse.json({ ok: false, error: photo.error }, { status: 422 });

  try {
    const key = chatKey(thread.id, randomBytes(16).toString("hex"), photo.ext);
    await putChatObject(key, photo.bytes, photo.contentType);
    const message = await postMessage({
      threadId: thread.id,
      fromCustomer: false,
      body: cleanBody(form?.get("body")) ?? "",
      authorName: user.name || user.email,
      attachment: { key, contentType: photo.contentType, name: photoName(file.name) },
    });
    return NextResponse.json({ ok: true, message: forAdmin(message) });
  } catch (error) {
    console.error("[chat] admin upload failed", error);
    return NextResponse.json({ ok: false, error: "That photo did not send." }, { status: 502 });
  }
}
