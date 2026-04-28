"use server";

import { z } from "zod";
import { db } from "@/lib/db";
import { guardFormSubmission } from "@/lib/security";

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

  await db.contactMessage.create({
    data: {
      name: data.name,
      email: data.email.toLowerCase(),
      phone: data.phone || null,
      subject: data.subject || null,
      body: data.body,
    },
  });

  return { ok: true };
}
