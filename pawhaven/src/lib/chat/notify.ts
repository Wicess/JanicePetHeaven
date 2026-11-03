import "server-only";
import { after } from "next/server";
import { KENNEL } from "@/lib/kennel";
import { maskEmail, redactContact } from "@/lib/chat/rules";

/**
 * The owner's phone alert for a new customer chat message, through ntfy.
 *
 * Its own topic, NTFY_TOPIC_CHAT, so chats can ring differently from orders
 * and leads; NTFY_TOPIC (the site's existing alert topic, src/lib/notify.ts)
 * until that is set.
 *
 * Same privacy rule as the rest of the site's alerts: a display name, a masked
 * email and the message with any email address or phone number in it masked.
 * Never the photo itself, never a link that opens it — the details are one tap
 * away in the admin. Sent with `after()` so the customer never waits on ntfy,
 * retried because a customer waiting in a chat is the alert that must not be
 * lost, and it never throws.
 */

const ATTEMPTS = 3;

function encodeHeader(value: string) {
  return /^[\x20-\x7e]*$/.test(value)
    ? value
    : `=?UTF-8?B?${Buffer.from(value, "utf8").toString("base64")}?=`;
}

export function chatAlertTopic(): string | null {
  return process.env.NTFY_TOPIC_CHAT || process.env.NTFY_TOPIC || null;
}

export function alertOperator(input: {
  readonly threadId: string;
  readonly publicId: string;
  readonly displayName: string;
  readonly email: string | null;
  readonly preview: string;
  readonly photo?: boolean;
}): void {
  const topic = chatAlertTopic();
  if (!topic) {
    console.info(`[chat] ntfy not configured; alert skipped for ${input.publicId}`);
    return;
  }
  const server = (process.env.NTFY_SERVER || "https://ntfy.sh").replace(/\/$/, "");
  const click = `${KENNEL.siteUrl.replace(/\/$/, "")}/admin/messages?thread=${encodeURIComponent(input.threadId)}`;

  // The display name can be derived from an email local part; mask it if so.
  const who = redactContact(input.displayName).slice(0, 60);
  const title = input.photo ? `${who} sent a photo` : `New chat message from ${who}`;
  const lines = [
    redactContact(input.preview).slice(0, 280) || (input.photo ? "Photo attached." : "New message"),
    input.email ? `Email: ${maskEmail(input.email)}` : null,
    `Chat: ${input.publicId}`,
  ].filter(Boolean);

  const send = async () => {
    for (let attempt = 1; attempt <= ATTEMPTS; attempt += 1) {
      try {
        const res = await fetch(`${server}/${encodeURIComponent(topic)}`, {
          method: "POST",
          body: lines.join("\n"),
          headers: {
            Title: encodeHeader(title),
            Priority: "5",
            Tags: input.photo ? "camera,chat" : "speech_balloon,chat",
            Click: click,
            ...(process.env.NTFY_TOKEN
              ? { Authorization: `Bearer ${process.env.NTFY_TOKEN}` }
              : {}),
          },
          signal: AbortSignal.timeout(6000),
        });
        if (res.ok) return;
        if (res.status < 500 && res.status !== 429) break;
      } catch {
        /* retried below */
      }
      if (attempt < ATTEMPTS) await new Promise((r) => setTimeout(r, 400 * attempt));
    }
    console.error(`[chat] ntfy alert not delivered for ${input.publicId}`);
  };

  try {
    after(send);
  } catch {
    void send();
  }
}
