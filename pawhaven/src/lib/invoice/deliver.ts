import "server-only";
import { randomBytes } from "node:crypto";
import { ensureThread, postMessage, visitorId } from "@/lib/chat/core";
import { chatKey, putChatObject } from "@/lib/chat/storage";
import { KENNEL } from "@/lib/kennel";
import { notify } from "@/lib/notify";
import { renderInvoicePng } from "./render";
import type { InvoiceData } from "./types";

/**
 * The chat thread of the browser making this request, created if needed.
 *
 * Must run inside the request (it reads and may set the visitor cookie), so
 * callers resolve it BEFORE handing the slow render to after(). Returns null
 * when chat storage is unavailable — the order itself must never fail on it.
 */
export async function buyerThreadId(buyer: {
  name: string;
  email: string;
  /** The buyer's account id, so the thread is bound to it from the start and
   *  can follow them to another device once their account is verified. */
  userId?: string | null;
}): Promise<string | null> {
  try {
    const visitor = await visitorId(true);
    if (!visitor) return null;
    const thread = await ensureThread({
      visitor,
      email: buyer.email,
      name: buyer.name,
      customer: buyer.userId ? { id: buyer.userId, verified: false } : null,
    });
    return thread.id;
  } catch (err) {
    console.error("[invoice] could not resolve the buyer's chat thread", err);
    return null;
  }
}

/**
 * Render the invoice and post it into the thread as a team message with the
 * PNG attached (private: served only to that browser and to staff).
 *
 * Rendering is retried once — a cold image worker or a storage blip is the
 * usual failure. If it still fails the message is NOT posted (a "here is your
 * invoice" line with no image looks broken), and the owner is alerted instead.
 */
export async function postInvoiceToThread(input: {
  readonly threadId: string;
  readonly data: InvoiceData;
  readonly message: string;
  readonly fileName: string;
  /** Admin page to open from the failure alert. */
  readonly adminPath: string;
}): Promise<boolean> {
  let lastErr: unknown;
  for (let attempt = 0; attempt < 2; attempt++) {
    try {
      const png = await renderInvoicePng(input.data);
      const key = chatKey(input.threadId, randomBytes(12).toString("hex"), "png");
      await putChatObject(key, png, "image/png");
      await postMessage({
        threadId: input.threadId,
        fromCustomer: false,
        body: input.message,
        authorName: KENNEL.name,
        attachment: { key, contentType: "image/png", name: input.fileName },
      });
      return true;
    } catch (err) {
      lastErr = err;
    }
  }
  console.error(`[invoice] ${input.data.number} could not be sent to chat`, lastErr);
  notify({
    title: `Invoice not sent to chat: ${input.data.number}`,
    message: `The invoice image for ${input.data.number} (${input.data.billTo.name}) failed to render or upload. Send the details by hand.`,
    tags: ["warning"],
    priority: 4,
    path: input.adminPath,
  });
  return false;
}
