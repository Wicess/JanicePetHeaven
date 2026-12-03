import { KENNEL } from "@/lib/kennel";

/**
 * Thin wrapper around Brevo's transactional API.
 *
 * Deliberately degrades instead of throwing: if BREVO_API_KEY is unset (local
 * development, preview builds, a lapsed key) the caller still succeeds and the
 * enquiry is still recorded. Losing the email is an inconvenience; losing the
 * enquiry because the mail provider was misconfigured is a lost sale.
 *
 * Called through the REST endpoint rather than @getbrevo/brevo: the SDK is a
 * generated client wrapping one POST, and one `fetch` has no dependency to
 * keep current.
 */

const ENDPOINT = "https://api.brevo.com/v3/smtp/email";

export type Attachment = { filename: string; content: Buffer };

export type SendResult =
  | { sent: true; id: string | null }
  | { sent: false; reason: "not-configured" | "failed"; error?: string };

/**
 * KENNEL.fromEmail is stored in the RFC 5322 form Resend accepted
 * (`Janice Pet Heaven <contact@janicepetheaven.com>`). Brevo wants the parts separately, so
 * split it here rather than making every config site remember the difference.
 * A bare address is fine too — the kennel name is then used as the label.
 */
function parseSender(value: string): { name: string; email: string } {
  const match = value.match(/^\s*(.*?)\s*<\s*([^>]+)\s*>\s*$/);
  if (match) return { name: match[1] || KENNEL.name, email: match[2] };
  return { name: KENNEL.name, email: value.trim() };
}

export async function sendEmail(opts: {
  to: string | string[];
  subject: string;
  html: string;
  text: string;
  replyTo?: string;
  attachments?: Attachment[];
}): Promise<SendResult> {
  const key = process.env.BREVO_API_KEY;
  if (!key) {
    console.warn(
      `[email] BREVO_API_KEY not set — skipped "${opts.subject}" to ${opts.to}`,
    );
    return { sent: false, reason: "not-configured" };
  }

  const recipients = (Array.isArray(opts.to) ? opts.to : [opts.to]).map(
    (email) => ({ email }),
  );

  try {
    const res = await fetch(ENDPOINT, {
      method: "POST",
      headers: {
        "api-key": key,
        "content-type": "application/json",
        accept: "application/json",
      },
      body: JSON.stringify({
        sender: parseSender(KENNEL.fromEmail),
        to: recipients,
        subject: opts.subject,
        htmlContent: opts.html,
        textContent: opts.text,
        ...(opts.replyTo ? { replyTo: { email: opts.replyTo } } : {}),
        ...(opts.attachments?.length
          ? {
              attachment: opts.attachments.map((a) => ({
                name: a.filename,
                content: a.content.toString("base64"),
              })),
            }
          : {}),
      }),
    });

    if (!res.ok) {
      /* Brevo reports failures as JSON `{ code, message }`; read it as text so
         an HTML error page from a proxy does not throw on top of the error we
         are already handling. */
      const detail = (await res.text().catch(() => "")).slice(0, 300);
      console.error(`[email] Brevo returned ${res.status}`, detail);
      return {
        sent: false,
        reason: "failed",
        error: `${res.status} ${detail}`,
      };
    }

    const data = (await res.json().catch(() => null)) as {
      messageId?: string;
    } | null;
    return { sent: true, id: data?.messageId ?? null };
  } catch (err) {
    console.error("[email] threw", err);
    return {
      sent: false,
      reason: "failed",
      error: err instanceof Error ? err.message : String(err),
    };
  }
}
