import "server-only";
import { db } from "@/lib/db";
import { sendEmail } from "@/lib/email";
import { escapeHtml, renderEmail } from "@/lib/email-layout";
import { KENNEL } from "@/lib/kennel";
import { ensureThread, postMessage, visitorId } from "@/lib/chat/core";
import { deriveDisplayName, MAX_BODY, newPublicId } from "@/lib/chat/rules";

/**
 * The contact form and the live chat share one inbox.
 *
 * A /contact submission is posted into the sender's chat thread as a customer
 * message, so the team sees it in Admin → Messages and answers it from there.
 * Because the sender has usually left the site by then, a team reply to anyone
 * who is not looking at the chat right now is also emailed to them
 * (emailReplyIfAway) — the welcome line already promises "if you leave the
 * site, we will answer by email".
 */

export interface ContactForChat {
  readonly name: string;
  readonly email: string;
  readonly phone: string | null;
  readonly subject: string | null;
  readonly body: string;
  readonly ip?: string | null;
}

export function contactChatBody(c: Omit<ContactForChat, "ip">): string {
  const head = [
    `📨 Sent from the contact form`,
    c.subject ? `Subject: ${c.subject}` : null,
    `Email: ${c.email}`,
    c.phone ? `Phone: ${c.phone}` : null,
  ].filter(Boolean);
  return `${head.join("\n")}\n\n${c.body}`.slice(0, MAX_BODY);
}

/**
 * The thread a contact message belongs in: this browser's own chat thread when
 * it is for the same person (so the reply also appears in their chat widget),
 * otherwise a thread of its own keyed to no browser. A thread is never found by
 * email — that is unverified (lib/chat/core.ts).
 */
async function threadFor(c: ContactForChat, withBrowser: boolean) {
  const visitor = withBrowser ? await visitorId(true).catch(() => null) : null;
  if (visitor) {
    const existing = await db.supportThread.findFirst({
      where: { visitorId: visitor },
      orderBy: { lastMessageAt: "desc" },
      select: { email: true },
    });
    if (!existing?.email || existing.email === c.email) {
      return ensureThread({ visitor, email: c.email, name: c.name });
    }
  }
  const publicId = newPublicId();
  return db.supportThread.create({
    data: {
      visitorId: null,
      publicId,
      email: c.email,
      name: c.name,
      displayName: deriveDisplayName({ name: c.name, email: c.email, publicId }),
    },
  });
}

/** Post a contact submission into the chat inbox. Returns the thread id. */
export async function postContactToChat(
  c: ContactForChat,
  opts: { withBrowser?: boolean; at?: Date } = {},
): Promise<string> {
  const thread = await threadFor(c, opts.withBrowser ?? true);
  const seenBefore = thread.customerLastSeenAt;
  const message = await postMessage({
    threadId: thread.id,
    fromCustomer: true,
    body: contactChatBody(c),
    authorName: c.name,
    ip: c.ip ?? null,
  });
  /* postMessage stamps "customer last seen" because a chat message means the
     chat is open. A form submission does not, and that stamp is what decides
     whether a reply is also emailed — so put it back. A backfilled message
     keeps its original time. */
  await db.supportThread.update({
    where: { id: thread.id },
    data: {
      customerLastSeenAt: seenBefore,
      ...(opts.at ? { lastMessageAt: opts.at } : {}),
    },
  });
  if (opts.at) {
    await db.supportMessage.update({ where: { id: message.id }, data: { createdAt: opts.at } });
  }
  return thread.id;
}

/** Someone whose chat panel stamped presence this recently is reading live. */
const ONLINE_WINDOW_MS = 2 * 60_000;

/**
 * Email a team reply to a customer who is not in the chat right now. Best
 * effort: the reply is already saved in the thread, so a mail failure is
 * logged, never thrown.
 */
export async function emailReplyIfAway(thread: {
  readonly email: string | null;
  readonly name: string | null;
  readonly customerLastSeenAt: Date | null;
  readonly publicId: string | null;
}, reply: string): Promise<boolean> {
  if (!thread.email) return false;
  const seen = thread.customerLastSeenAt?.getTime() ?? 0;
  if (Date.now() - seen < ONLINE_WINDOW_MS) return false;

  const site = KENNEL.siteUrl.replace(/\/$/, "");
  const first = thread.name?.trim().split(/\s+/)[0] || "there";
  const html = renderEmail({
    preheader: reply.slice(0, 120),
    heading: `Hi ${escapeHtml(first)}, here is our reply.`,
    bodyHtml: `
      <p style="margin:0 0 18px;white-space:normal">${escapeHtml(reply).replace(/\r\n|\r|\n/g, "<br>")}</p>
      <p style="margin:0;font-size:13px;color:#5C5A53">
        Reply to this email, or carry on in the chat on ${escapeHtml(KENNEL.domain)}${
          thread.publicId ? ` (conversation ${escapeHtml(thread.publicId)})` : ""
        }.
      </p>`,
    button: { label: `Open ${KENNEL.name}`, href: site },
  });
  const text = `Hi ${first},\n\n${reply}\n\nReply to this email, or carry on in the chat on ${KENNEL.domain}.\n\n${KENNEL.name}\n${site}`;

  try {
    const res = await sendEmail({
      to: thread.email,
      subject: `Reply from ${KENNEL.name}`,
      html,
      text,
      replyTo: KENNEL.inboxEmail,
    });
    return res.sent;
  } catch (err) {
    console.error("[chat] reply email failed", err);
    return false;
  }
}

/**
 * Email ONE team message to the customer, on demand.
 *
 * Unlike emailReplyIfAway this ignores presence and the away window: it fires
 * because the operator picked a reply they had already sent in the chat and
 * asked to forward it to the address on the thread. Returns whether the mail
 * provider accepted it, so the caller can tell the operator it actually went.
 */
export async function emailChatMessageToCustomer(input: {
  readonly to: string;
  readonly body: string;
  readonly customerName?: string | null;
}): Promise<boolean> {
  const site = KENNEL.siteUrl.replace(/\/$/, "");
  const first = input.customerName?.trim().split(/\s+/)[0] || "there";
  const html = renderEmail({
    preheader: input.body.slice(0, 120),
    heading: `Hi ${escapeHtml(first)}, a note from ${escapeHtml(KENNEL.name)}.`,
    bodyHtml: `
      <p style="margin:0 0 18px;white-space:normal">${escapeHtml(input.body).replace(/\r\n|\r|\n/g, "<br>")}</p>
      <p style="margin:0;font-size:13px;color:#5C5A53">
        Reply to this email, or carry on in the chat on ${escapeHtml(KENNEL.domain)}.
      </p>`,
    button: { label: `Open ${KENNEL.name}`, href: site },
  });
  const text = `Hi ${first},\n\n${input.body}\n\nReply to this email, or carry on in the chat on ${KENNEL.domain}.\n\n${KENNEL.name}\n${site}`;

  try {
    const res = await sendEmail({
      to: input.to,
      subject: `A message from ${KENNEL.name}`,
      html,
      text,
      replyTo: KENNEL.inboxEmail,
    });
    return res.sent;
  } catch (err) {
    console.error("[chat] message email failed", err);
    return false;
  }
}
