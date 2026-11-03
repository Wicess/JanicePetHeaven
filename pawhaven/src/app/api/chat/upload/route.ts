import { randomBytes } from "node:crypto";
import { NextResponse } from "next/server";
import { isChatUnavailable, postMessage } from "@/lib/chat/core";
import { afterCustomerSend, emailField, openCustomerSend } from "@/lib/chat/customer-send";
import { photoName, preparePhoto } from "@/lib/chat/photo";
import { cleanBody } from "@/lib/chat/rules";
import { forCustomer } from "@/lib/chat/serialize";
import { chatKey, chatStorageConfigured, putChatObject } from "@/lib/chat/storage";

/**
 * A customer sends a photo, with an optional caption. One photo per message:
 * a caption belongs to the picture it describes. The photo is decoded and
 * re-encoded (lib/chat/photo.ts) and stored PRIVATELY in R2.
 *
 * Multipart to a route handler rather than a Server Action: actions cap
 * bodies at 2 MB here, and a phone photo is several.
 */
export async function POST(request: Request) {
  if (!chatStorageConfigured()) {
    return NextResponse.json(
      { ok: false, error: "Photos cannot be sent here yet — please describe it in a message." },
      { status: 503 },
    );
  }

  const form = await request.formData().catch(() => null);
  const file = form?.get("file");
  if (!(file instanceof File) || file.size === 0) {
    return NextResponse.json({ ok: false, error: "Choose a photo to send." }, { status: 422 });
  }

  const photo = await preparePhoto(new Uint8Array(await file.arrayBuffer()));
  if (!photo.ok) return NextResponse.json({ ok: false, error: photo.error }, { status: 422 });

  const typed = emailField.safeParse(form?.get("email") ?? "");

  try {
    const gate = await openCustomerSend({
      typedEmail: typed.success ? typed.data : null,
      kind: "upload",
    });
    if (!gate.ok) return gate.response;
    const { thread, ip, wasWaiting, previousCustomerAt } = gate;

    const key = chatKey(thread.id, randomBytes(16).toString("hex"), photo.ext);
    await putChatObject(key, photo.bytes, photo.contentType);

    const caption = cleanBody(form?.get("body")) ?? "";
    const message = await postMessage({
      threadId: thread.id,
      fromCustomer: true,
      body: caption,
      ip,
      attachment: { key, contentType: photo.contentType, name: photoName(file.name) },
    });
    await afterCustomerSend({ thread, wasWaiting, previousCustomerAt, preview: caption, photo: true });

    return NextResponse.json({
      ok: true,
      message: forCustomer(message),
      publicId: thread.publicId,
      hasEmail: true,
    });
  } catch (error) {
    if (isChatUnavailable(error)) {
      return NextResponse.json(
        { ok: false, unavailable: true, error: "Chat is not available right now." },
        { status: 503 },
      );
    }
    console.error("[chat] upload failed", error);
    return NextResponse.json({ ok: false, error: "That photo did not send. Please try again." }, { status: 502 });
  }
}
