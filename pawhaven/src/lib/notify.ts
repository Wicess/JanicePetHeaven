import "server-only";
import { after } from "next/server";
import { KENNEL } from "@/lib/kennel";

/**
 * Push alerts to the team's phones through ntfy (https://ntfy.sh).
 *
 * Subscribe in the ntfy app to NTFY_TOPIC on NTFY_SERVER and every new order,
 * puppy enquiry and newsletter sign-up arrives as a notification.
 *
 * Anyone who knows an ntfy.sh topic name can read it, so the topic is a long
 * random string and alerts carry only what is needed to act — first name,
 * state, totals — never a full email address, phone or street address. The
 * details are one tap away in the admin.
 *
 * Sent with `after()` so the visitor's response never waits on ntfy, and it
 * never throws: a notification outage must not cost an order.
 */

type Alert = {
  title: string;
  message: string;
  /** ntfy emoji shortcodes, e.g. "dog", "package". */
  tags?: string[];
  /** 1 (min) – 5 (urgent). Orders and enquiries default to 4 (high). */
  priority?: 1 | 2 | 3 | 4 | 5;
  /** Admin path opened when the notification is tapped. */
  path?: string;
};

export function notify(alert: Alert) {
  const topic = process.env.NTFY_TOPIC;
  if (!topic) return;
  const server = (process.env.NTFY_SERVER || "https://ntfy.sh").replace(/\/$/, "");

  const send = async () => {
    try {
      const res = await fetch(`${server}/${encodeURIComponent(topic)}`, {
        method: "POST",
        body: alert.message,
        headers: {
          Title: encodeHeader(alert.title),
          Priority: String(alert.priority ?? 3),
          ...(alert.tags?.length ? { Tags: alert.tags.join(",") } : {}),
          ...(alert.path ? { Click: `${KENNEL.siteUrl}${alert.path}` } : {}),
          ...(process.env.NTFY_TOKEN
            ? { Authorization: `Bearer ${process.env.NTFY_TOKEN}` }
            : {}),
        },
        signal: AbortSignal.timeout(5000),
      });
      if (!res.ok) console.warn(`[notify] ntfy ${res.status}: ${alert.title}`);
    } catch (err) {
      console.warn(`[notify] ntfy failed: ${alert.title}`, err);
    }
  };

  try {
    after(send);
  } catch {
    // Outside a request (scripts, tests): send directly.
    void send();
  }
}

/** Headers must be Latin-1; ntfy decodes RFC 2047 for anything else (emoji, "—"). */
function encodeHeader(value: string) {
  return /^[\x20-\x7e]*$/.test(value)
    ? value
    : `=?UTF-8?B?${Buffer.from(value, "utf8").toString("base64")}?=`;
}

/** `jane.doe@gmail.com` → `j***@gmail.com` */
export function maskEmail(email: string) {
  const [user, domain] = email.split("@");
  return domain ? `${user.slice(0, 1)}***@${domain}` : "***";
}

export const firstName = (fullName: string) => fullName.trim().split(/\s+/)[0] ?? "";
