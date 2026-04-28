"use server";

import { z } from "zod";
import { db } from "@/lib/db";
import { guardFormSubmission } from "@/lib/security";
import { VOLUNTEER_SKILLS as SKILLS } from "@/lib/volunteer-skills";

const schema = z.object({
  name: z.string().min(2, "Required"),
  email: z.string().email("Enter a valid email"),
  phone: z.string().min(7, "Enter your phone number"),
  city: z.string().optional().or(z.literal("")),
  state: z.string().optional().or(z.literal("")),
  skills: z.array(z.string()).default([]),
  availability: z.string().optional().or(z.literal("")),
  notes: z.string().optional().or(z.literal("")),
});

export type VolunteerApplyState =
  | { ok: false; error?: string }
  | { ok: true };

export async function applyToVolunteer(
  _prev: VolunteerApplyState,
  formData: FormData,
): Promise<VolunteerApplyState> {
  const guard = await guardFormSubmission(formData, {
    scope: "volunteer",
    limit: { max: 3, window: "1h" },
  });
  if (!guard.ok) return { ok: false, error: guard.message };

  const skills = SKILLS.filter((s) => formData.get(`skill:${s}`) === "on");

  const parsed = schema.safeParse({
    name: formData.get("name"),
    email: formData.get("email"),
    phone: formData.get("phone"),
    city: formData.get("city") ?? "",
    state: formData.get("state") ?? "",
    skills,
    availability: formData.get("availability") ?? "",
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
      city: data.city || undefined,
      state: data.state ? data.state.toUpperCase() : undefined,
      role: "VOLUNTEER",
    },
    create: {
      email: data.email.toLowerCase(),
      name: data.name,
      phone: data.phone,
      city: data.city || null,
      state: data.state ? data.state.toUpperCase() : null,
      role: "VOLUNTEER",
    },
  });

  await db.volunteer.upsert({
    where: { userId: user.id },
    update: {
      skills: data.skills,
      availability: data.availability || null,
      notes: data.notes || null,
      status: "APPLIED",
    },
    create: {
      userId: user.id,
      skills: data.skills,
      availability: data.availability || null,
      notes: data.notes || null,
      status: "APPLIED",
    },
  });

  return { ok: true };
}
