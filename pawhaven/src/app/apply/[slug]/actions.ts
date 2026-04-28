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

  // Always upsert by email so the application has a stable owner.
  // If they're already signed in with the same email it's a no-op on identity.
  const applicant = await db.user.upsert({
    where: { email: data.email.toLowerCase() },
    update: {
      name: data.fullName,
      phone: data.phone,
      addressLine1: data.addressLine1,
      addressLine2: data.addressLine2 || null,
      city: data.city,
      state: data.state.toUpperCase(),
      postalCode: data.postalCode,
    },
    create: {
      email: data.email.toLowerCase(),
      name: data.fullName,
      phone: data.phone,
      role: "ADOPTER",
      addressLine1: data.addressLine1,
      addressLine2: data.addressLine2 || null,
      city: data.city,
      state: data.state.toUpperCase(),
      postalCode: data.postalCode,
    },
  });

  const fenceHeight =
    typeof data.fenceHeightFt === "number" ? data.fenceHeightFt : null;

  const application = await db.application.create({
    data: {
      petId: pet.id,
      applicantId: applicant.id,
      status: "SUBMITTED",
      submittedAt: new Date(),
      housingType: data.housingType,
      ownsHome: data.ownsHome,
      landlordName: data.landlordName || null,
      landlordPhone: data.landlordPhone || null,
      hasYard: data.hasYard,
      hasFence: data.hasFence,
      fenceHeightFt: fenceHeight,
      householdSize: data.householdSize,
      hasChildren: data.hasChildren,
      childrenAges: data.childrenAges || null,
      currentPets: data.currentPets || null,
      pastPets: data.pastPets || null,
      vetName: data.vetName || null,
      vetPhone: data.vetPhone || null,
      workSchedule: data.workSchedule,
      hoursAlone: data.hoursAlone,
      fitNarrative: data.fitNarrative,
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
