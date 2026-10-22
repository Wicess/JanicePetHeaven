"use server";

import { stampMilestone } from "@/lib/analytics/visitor";
import { z } from "zod";
import { db } from "@/lib/db";
import { guardFormSubmission } from "@/lib/security";
import { notify, maskEmail } from "@/lib/notify";

const schema = z.object({
  email: z.string().email("Enter a valid email"),
  source: z.string().optional().or(z.literal("")),
});

export type NewsletterState =
  | { ok: false; error?: string }
  | { ok: true };

export async function subscribeNewsletter(
  _prev: NewsletterState,
  formData: FormData,
): Promise<NewsletterState> {
  const guard = await guardFormSubmission(formData, {
    scope: "newsletter",
    limit: { max: 5, window: "10m" },
  });
  if (!guard.ok) return { ok: false, error: guard.message };

  const parsed = schema.safeParse({
    email: formData.get("email"),
    source: formData.get("source") ?? "",
  });
  if (!parsed.success) {
    return {
      ok: false,
      error: parsed.error.issues[0]?.message ?? "Invalid email",
    };
  }
  const { email, source } = parsed.data;

  let isNew = false;
  try {
    const existing = await db.subscriber.findUnique({
      where: { email: email.toLowerCase() },
      select: { unsubscribedAt: true },
    });
    isNew = !existing || existing.unsubscribedAt !== null;
    await db.subscriber.upsert({
      where: { email: email.toLowerCase() },
      update: {
        source: source || undefined,
        unsubscribedAt: null,
      },
      create: {
        email: email.toLowerCase(),
        source: source || null,
        confirmedAt: new Date(),
      },
    });
  } catch {
    // Don't leak DB errors to anonymous users.
    return { ok: false, error: "Could not subscribe — please try again." };
  }

  if (isNew) {
    await stampMilestone("newsletter", email);
    notify({
      title: "New newsletter subscriber",
      message: `${maskEmail(email)}${source ? ` · from ${source}` : ""}`,
      tags: ["envelope_with_arrow"],
      priority: 2,
      path: "/admin",
    });
  }

  return { ok: true };
}
