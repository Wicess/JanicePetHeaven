"use server";

import { redirect } from "next/navigation";
import { z } from "zod";
import { db } from "@/lib/db";
import { getSession } from "@/lib/auth";
import { guardFormSubmission } from "@/lib/security";

const schema = z.object({
  amountCents: z.coerce.number().min(500, "Minimum $5"),
  frequency: z.enum(["ONE_TIME", "MONTHLY"]),
  donorName: z.string().min(2, "Required"),
  donorEmail: z.string().email("Enter a valid email"),
  message: z.string().optional().or(z.literal("")),
});

export type DonateState =
  | { ok: false; error?: string }
  | { ok: true };

export async function donate(
  _prev: DonateState,
  formData: FormData,
): Promise<DonateState> {
  const guard = await guardFormSubmission(formData, {
    scope: "donate",
    limit: { max: 5, window: "1h" },
  });
  if (!guard.ok) return { ok: false, error: guard.message };

  const parsed = schema.safeParse({
    amountCents: formData.get("amountCents"),
    frequency: formData.get("frequency"),
    donorName: formData.get("donorName"),
    donorEmail: formData.get("donorEmail"),
    message: formData.get("message") ?? "",
  });
  if (!parsed.success) {
    return {
      ok: false,
      error: parsed.error.issues[0]?.message ?? "Invalid input",
    };
  }
  const data = parsed.data;
  const session = await getSession();

  // Demo mode — Stripe integration is a one-block swap on success
  const donation = await db.donation.create({
    data: {
      userId: session?.id ?? null,
      amountCents: data.amountCents,
      currency: "USD",
      frequency: data.frequency,
      status: "SUCCEEDED",
      donorName: data.donorName,
      donorEmail: data.donorEmail.toLowerCase(),
      message: data.message || null,
    },
  });

  redirect(`/donate/thanks?id=${donation.id}`);
}
