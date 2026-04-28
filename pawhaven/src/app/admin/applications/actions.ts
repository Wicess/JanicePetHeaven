"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import type { ApplicationStatus, MeetGreetMode, MeetGreetStatus } from "@prisma/client";
import { db } from "@/lib/db";
import { requireAdmin } from "@/lib/admin";

const ALLOWED_STATUSES: ApplicationStatus[] = [
  "DRAFT",
  "SUBMITTED",
  "UNDER_REVIEW",
  "APPROVED",
  "DECLINED",
  "ON_HOLD",
  "WITHDRAWN",
  "COMPLETED",
];

export async function updateApplicationStatus(
  applicationId: string,
  status: ApplicationStatus,
  decisionNotes?: string,
) {
  const admin = await requireAdmin();
  if (!ALLOWED_STATUSES.includes(status)) {
    return { ok: false, error: "Invalid status" };
  }

  const app = await db.application.update({
    where: { id: applicationId },
    data: {
      status,
      reviewedById: admin.id,
      reviewedAt: new Date(),
      decisionNotes:
        decisionNotes !== undefined ? decisionNotes.trim() || null : undefined,
    },
  });

  await db.auditLog.create({
    data: {
      actorId: admin.id,
      action: "application.status.changed",
      entity: "Application",
      entityId: app.id,
      metadata: { status },
    },
  });

  revalidatePath("/admin/applications");
  revalidatePath(`/admin/applications/${app.id}`);
  return { ok: true };
}

export async function saveDecisionNotes(
  applicationId: string,
  notes: string,
) {
  const admin = await requireAdmin();
  await db.application.update({
    where: { id: applicationId },
    data: {
      decisionNotes: notes.trim() || null,
      reviewedById: admin.id,
      reviewedAt: new Date(),
    },
  });
  await db.auditLog.create({
    data: {
      actorId: admin.id,
      action: "application.notes.saved",
      entity: "Application",
      entityId: applicationId,
    },
  });
  revalidatePath(`/admin/applications/${applicationId}`);
  return { ok: true };
}

export async function scheduleMeetGreet(
  applicationId: string,
  values: {
    scheduledAt: string;
    mode: MeetGreetMode;
    location?: string;
    videoUrl?: string;
    notes?: string;
  },
) {
  const admin = await requireAdmin();
  if (!values.scheduledAt) {
    return { ok: false, error: "Pick a date and time" };
  }
  const meet = await db.meetGreet.create({
    data: {
      applicationId,
      scheduledAt: new Date(values.scheduledAt),
      mode: values.mode,
      location: values.location?.trim() || null,
      videoUrl: values.videoUrl?.trim() || null,
      notes: values.notes?.trim() || null,
      status: "SCHEDULED",
    },
  });
  await db.auditLog.create({
    data: {
      actorId: admin.id,
      action: "meetgreet.scheduled",
      entity: "MeetGreet",
      entityId: meet.id,
      metadata: { applicationId },
    },
  });
  revalidatePath(`/admin/applications/${applicationId}`);
  return { ok: true };
}

export async function updateMeetGreetStatus(
  meetGreetId: string,
  status: MeetGreetStatus,
) {
  const admin = await requireAdmin();
  const meet = await db.meetGreet.update({
    where: { id: meetGreetId },
    data: { status },
  });
  await db.auditLog.create({
    data: {
      actorId: admin.id,
      action: "meetgreet.status.changed",
      entity: "MeetGreet",
      entityId: meet.id,
      metadata: { status },
    },
  });
  revalidatePath(`/admin/applications/${meet.applicationId}`);
  return { ok: true };
}

export async function completeAdoption(
  applicationId: string,
  values: { signedName: string; feeCents: number },
) {
  const admin = await requireAdmin();
  if (!values.signedName.trim()) {
    return { ok: false, error: "Signed name is required" };
  }

  const app = await db.application.findUnique({
    where: { id: applicationId },
    include: { pet: true },
  });
  if (!app) return { ok: false, error: "Application not found" };

  await db.$transaction(async (tx) => {
    await tx.adoptionContract.upsert({
      where: { applicationId },
      update: {
        signedName: values.signedName.trim(),
        feeCents: values.feeCents,
      },
      create: {
        applicationId,
        signedName: values.signedName.trim(),
        feeCents: values.feeCents,
      },
    });
    await tx.application.update({
      where: { id: applicationId },
      data: { status: "COMPLETED" },
    });
    await tx.pet.update({
      where: { id: app.petId },
      data: { status: "ADOPTED" },
    });
    // Soft-decline any other pending applications for the same pet
    await tx.application.updateMany({
      where: {
        petId: app.petId,
        id: { not: applicationId },
        status: { in: ["SUBMITTED", "UNDER_REVIEW", "APPROVED", "ON_HOLD"] },
      },
      data: { status: "DECLINED", decisionNotes: "Pet was adopted by another family." },
    });
  });

  await db.auditLog.create({
    data: {
      actorId: admin.id,
      action: "adoption.completed",
      entity: "Application",
      entityId: applicationId,
      metadata: { petId: app.petId },
    },
  });

  revalidatePath("/admin/applications");
  revalidatePath(`/admin/applications/${applicationId}`);
  revalidatePath("/admin/pets");
  revalidatePath(`/adopt/${app.pet.slug}`);
  redirect(`/admin/applications/${applicationId}/contract`);
}
