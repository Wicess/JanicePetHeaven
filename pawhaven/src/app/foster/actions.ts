"use server";

import { z } from "zod";
import { db } from "@/lib/db";
import { guardFormSubmission } from "@/lib/security";

const schema = z.object({
  name: z.string().min(2, "Required"),
  email: z.string().email("Enter a valid email"),
  phone: z.string().min(7, "Enter your phone number"),
  city: z.string().min(2, "Required"),
  state: z.string().min(2).max(2),
  capacity: z.coerce.number().min(1).max(10),
  hasYard: z.boolean(),
  hasOtherPets: z.boolean(),
  notes: z.string().optional().or(z.literal("")),
});

export type FosterApplyState =
  | { ok: false; error?: string }
  | { ok: true };

export async function applyToFoster(
  _prev: FosterApplyState,
  formData: FormData,
): Promise<FosterApplyState> {
  const guard = await guardFormSubmission(formData, {
    scope: "foster",
    limit: { max: 3, window: "1h" },
  });
  if (!guard.ok) return { ok: false, error: guard.message };

  const parsed = schema.safeParse({
    name: formData.get("name"),
    email: formData.get("email"),
    phone: formData.get("phone"),
    city: formData.get("city"),
    state: formData.get("state"),
    capacity: formData.get("capacity"),
    hasYard: formData.get("hasYard") === "on",
    hasOtherPets: formData.get("hasOtherPets") === "on",
    notes: formData.get("notes") ?? "",
  });
  if (!parsed.success) {
    return {
      ok: false,
      error: parsed.error.issues[0]?.message ?? "Invalid input",
    };
  }
  const data = parsed.data;

  const user = await db.user.upsert({
    where: { email: data.email.toLowerCase() },
    update: {
      name: data.name,
      phone: data.phone,
      city: data.city,
      state: data.state.toUpperCase(),
      role: "FOSTER",
    },
    create: {
      email: data.email.toLowerCase(),
      name: data.name,
      phone: data.phone,
      city: data.city,
      state: data.state.toUpperCase(),
      role: "FOSTER",
    },
  });

  await db.fosterProfile.upsert({
    where: { userId: user.id },
    update: {
      capacity: data.capacity,
      hasYard: data.hasYard,
      hasOtherPets: data.hasOtherPets,
      notes: data.notes || null,
      status: "PENDING",
    },
    create: {
      userId: user.id,
      capacity: data.capacity,
      hasYard: data.hasYard,
      hasOtherPets: data.hasOtherPets,
      notes: data.notes || null,
      status: "PENDING",
    },
  });

  return { ok: true };
}
