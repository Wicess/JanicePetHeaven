"use server";

import { stampMilestone } from "@/lib/analytics/visitor";
import { z } from "zod";
import { db } from "@/lib/db";
import { guardFormSubmission } from "@/lib/security";
import { sendEmail } from "@/lib/email";
import { notify, firstName, maskEmail } from "@/lib/notify";
import { KENNEL } from "@/lib/kennel";
import { postContactToChat } from "@/lib/chat/contact-thread";
import { clientIp } from "@/lib/chat/core";
import { refreshKennelSettings } from "@/lib/kennel-settings";
import {
  contactAcknowledgementEmail,
  contactNotificationEmail,
} from "@/lib/emails/contact-enquiry";

const schema = z.object({
  name: z.string().min(2, "Required"),
  email: z.string().email("Enter a valid email"),
  phone: z.string().optional().or(z.literal("")),
  subject: z.string().optional().or(z.literal("")),
  body: z.string().min(10, "Tell us a bit more"),
});

export type ContactState =
  | { ok: false; error?: string }
  | { ok: true };

export async function submitContact(
  _prev: ContactState,
  formData: FormData,
): Promise<ContactState> {
  await refreshKennelSettings();
  const guard = await guardFormSubmission(formData, {
    scope: "contact",
    limit: { max: 5, window: "10m" },
  });
  if (!guard.ok) return { ok: false, error: guard.message };

  const parsed = schema.safeParse({
    name: formData.get("name"),
    email: formData.get("email"),
    phone: formData.get("phone") ?? "",
    subject: formData.get("subject") ?? "",
    body: formData.get("body"),
  });
  if (!parsed.success) {
    return {
      ok: false,
      error: parsed.error.issues[0]?.message ?? "Invalid input",
    };
  }
  const data = parsed.data;

  const email = data.email.toLowerCase();

  await stampMilestone("contact", email);
  await db.contactMessage.create({
    data: {
      name: data.name,
      email,
      phone: data.phone || null,
      subject: data.subject || null,
      body: data.body,
    },
  });

  /* Into the live-chat inbox too, so the team can answer from Admin → Messages.
     Best effort: the message is already saved above. */
  let threadId: string | null = null;
  try {
    threadId = await postContactToChat({
      name: data.name,
      email,
      phone: data.phone || null,
      subject: data.subject || null,
      body: data.body,
      ip: await clientIp(),
    });
  } catch (err) {
    console.error("[contact] could not post to the chat inbox", err);
  }

  // Phone alert, like enquiries and orders. The email is masked: ntfy topics are
  // public to anyone who knows the name.
  notify({
    title: data.subject
      ? `New contact message — ${data.subject}`
      : "New contact message",
    message: `${firstName(data.name)} · ${maskEmail(email)}`,
    tags: ["envelope"],
    priority: 5,
    path: threadId
      ? `/admin/messages?thread=${encodeURIComponent(threadId)}`
      : "/admin/messages",
  });

  /* The message is stored above, so the send is best-effort from here on. A
     missing API key or a provider outage must not turn a message we already
     hold into an error screen that makes the sender type it out again —
     sendEmail reports failures rather than throwing, and the try/catch is the
     belt to that braces. */
  const enquiry = {
    name: data.name,
    email,
    phone: data.phone || null,
    subject: data.subject || null,
    body: data.body,
  };

  try {
    // Our copy — the lead. replyTo is the sender, so reply answers them.
    await sendEmail({
      to: KENNEL.inboxEmail,
      subject: data.subject
        ? `Contact form — ${data.subject} — ${data.name}`
        : `Contact form — ${data.name}`,
      ...contactNotificationEmail(enquiry),
      replyTo: email,
    });

    // Their receipt. Replies come back to the shared inbox.
    await sendEmail({
      to: email,
      subject: `We have your message — ${KENNEL.name}`,
      ...contactAcknowledgementEmail(enquiry),
      replyTo: KENNEL.inboxEmail,
    });
  } catch (err) {
    console.error("[contact] email send failed", err);
  }

  return { ok: true };
}
