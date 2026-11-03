import { NextResponse } from "next/server";
import { z } from "zod";
import { isChatUnavailable, postMessage } from "@/lib/chat/core";
import { afterCustomerSend, emailField, openCustomerSend } from "@/lib/chat/customer-send";
import { cleanBody } from "@/lib/chat/rules";
import { forCustomer } from "@/lib/chat/serialize";

/**
 * A customer sends a chat message. Public and unauthenticated — the people
 * worth talking to have not signed in — so it is defended by an IP block and
 * an Upstash rate limit (lib/chat/customer-send.ts).
 */

const schema = z.object({
  body: z.string().max(8000),
  // Stored for the team, NEVER used to find a thread (lib/chat/core.ts).
  email: emailField.optional().or(z.literal("")),
  name: z.string().trim().max(80).optional(),
});

export async function POST(request: Request) {
  const parsed = schema.safeParse(await request.json().catch(() => null));
  if (!parsed.success) {
    return NextResponse.json({ ok: false, error: "Could not read that message." }, { status: 400 });
  }
  const body = cleanBody(parsed.data.body);
  if (!body) {
    return NextResponse.json({ ok: false, error: "Type a message first." }, { status: 422 });
  }

  try {
    const gate = await openCustomerSend({
      typedEmail: parsed.data.email || null,
      name: parsed.data.name || null,
      kind: "send",
    });
    if (!gate.ok) return gate.response;
    const { thread, ip, wasWaiting, previousCustomerAt } = gate;

    const message = await postMessage({ threadId: thread.id, fromCustomer: true, body, ip });
    await afterCustomerSend({ thread, wasWaiting, previousCustomerAt, preview: body, photo: false });

    return NextResponse.json({
      ok: true,
      message: forCustomer(message),
      publicId: thread.publicId,
      hasEmail: Boolean(thread.email),
    });
  } catch (error) {
    if (isChatUnavailable(error)) {
      return NextResponse.json(
        { ok: false, unavailable: true, error: "Chat is not available right now." },
        { status: 503 },
      );
    }
    console.error("[chat] send failed", error);
    return NextResponse.json({ ok: false, error: "That did not send. Please try again." }, { status: 500 });
  }
}
