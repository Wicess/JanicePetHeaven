import { Resend } from "resend";
import { KENNEL } from "@/lib/kennel";

/**
 * Thin wrapper around Resend.
 *
 * Deliberately degrades instead of throwing: if RESEND_API_KEY is unset (local
 * development, preview builds, a lapsed key) the caller still succeeds and the
 * user still gets their PDF via the direct download link. Losing the email is
 * an inconvenience; losing the enquiry because the mail provider was
 * misconfigured is a lost sale.
 */

export type Attachment = { filename: string; content: Buffer };

export type SendResult =
  | { sent: true; id: string | null }
  | { sent: false; reason: "not-configured" | "failed"; error?: string };

let client: Resend | null = null;

function getClient() {
  const key = process.env.RESEND_API_KEY;
  if (!key) return null;
  if (!client) client = new Resend(key);
  return client;
}

export async function sendEmail(opts: {
  to: string | string[];
  subject: string;
  html: string;
  text: string;
  replyTo?: string;
  attachments?: Attachment[];
}): Promise<SendResult> {
  const resend = getClient();
  if (!resend) {
    console.warn(
      `[email] RESEND_API_KEY not set — skipped "${opts.subject}" to ${opts.to}`,
    );
    return { sent: false, reason: "not-configured" };
  }

  try {
    const { data, error } = await resend.emails.send({
      from: KENNEL.fromEmail,
      to: Array.isArray(opts.to) ? opts.to : [opts.to],
      subject: opts.subject,
      html: opts.html,
      text: opts.text,
      replyTo: opts.replyTo,
      attachments: opts.attachments?.map((a) => ({
        filename: a.filename,
        content: a.content,
      })),
    });

    if (error) {
      console.error("[email] send failed", error);
      return { sent: false, reason: "failed", error: error.message };
    }
    return { sent: true, id: data?.id ?? null };
  } catch (err) {
    console.error("[email] threw", err);
    return {
      sent: false,
      reason: "failed",
      error: err instanceof Error ? err.message : String(err),
    };
  }
}
