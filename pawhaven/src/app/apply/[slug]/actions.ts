"use server";

import { redirect } from "next/navigation";
import { db } from "@/lib/db";
import { guardValues } from "@/lib/security";
import {
  applicationSchema,
  type ApplicationValues,
} from "@/lib/application-schema";

export type SubmitResult =
  | { ok: true; applicationId: string }
  | { ok: false; error: string };

export interface SubmitContext {
  honeypot?: string;
  turnstileToken?: string | null;
}

export async function submitApplication(
  petSlug: string,
  raw: ApplicationValues,
  context: SubmitContext = {},
): Promise<SubmitResult> {
  const guard = await guardValues(
    context.honeypot,
    context.turnstileToken,
    {
      scope: "apply",
      limit: { max: 5, window: "1h" },
    },
  );
  if (!guard.ok) {
    return { ok: false, error: guard.message };
  }

  const parsed = applicationSchema.safeParse(raw);
  if (!parsed.success) {
    return {
      ok: false,
      error: parsed.error.issues[0]?.message ?? "Invalid input",
    };
  }
  const data = parsed.data;

  const pet = await db.pet.findUnique({
    where: { slug: petSlug },
    select: { id: true, name: true },
  });
  if (!pet) {
    return { ok: false, error: "That dog could not be found." };
  }

  // Upsert by email so the application has a stable owner.
  const applicant = await db.user.upsert({
    where: { email: data.email.toLowerCase() },
    update: {
      name: data.fullName,
      phone: data.phone,
      city: data.city,
      state: data.state.toUpperCase(),
    },
    create: {
      email: data.email.toLowerCase(),
      name: data.fullName,
      phone: data.phone,
      role: "ADOPTER",
      city: data.city,
      state: data.state.toUpperCase(),
    },
  });

  const application = await db.application.create({
    data: {
      petId: pet.id,
      applicantId: applicant.id,
      status: "SUBMITTED",
      submittedAt: new Date(),
      // Interest paragraph reuses the existing fitNarrative column.
      fitNarrative: data.interest,
    },
  });

  await db.auditLog.create({
    data: {
      actorId: applicant.id,
      action: "application.submitted",
      entity: "Application",
      entityId: application.id,
      metadata: { petSlug, petName: pet.name },
    },
  });

  redirect(`/apply/${petSlug}/submitted?id=${application.id}`);
}
