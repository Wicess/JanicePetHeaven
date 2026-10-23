"use server";

import { pingIndexNow } from "@/lib/indexnow";
import { revalidatePath } from "next/cache";
import { revalidateSiteUrls } from "@/lib/revalidate-site-urls";
import { redirect } from "next/navigation";
import { db } from "@/lib/db";
import { requireAdmin, can } from "@/lib/admin";
import { petSchema, type PetValues } from "@/lib/pet-schema";
import { destroyByUrl, destroyMany } from "@/lib/storage";

export type PetActionResult =
  | { ok: true; petId: string }
  | { ok: false; error: string; fieldErrors?: Record<string, string> };

async function parseAndValidate(
  raw: unknown,
): Promise<
  | { ok: true; data: PetValues }
  | { ok: false; error: string; fieldErrors: Record<string, string> }
> {
  const parsed = petSchema.safeParse(raw);
  if (!parsed.success) {
    const fieldErrors: Record<string, string> = {};
    for (const issue of parsed.error.issues) {
      const path = issue.path.join(".");
      if (!fieldErrors[path]) fieldErrors[path] = issue.message;
    }
    return {
      ok: false,
      error: parsed.error.issues[0]?.message ?? "Invalid input",
      fieldErrors,
    };
  }
  return { ok: true, data: parsed.data };
}

function toPetData(values: PetValues) {
  const num = (v: number | "" | null | undefined) =>
    typeof v === "number" ? v : null;
  const str = (v: string | undefined) => (v ? v : null);
  return {
    slug: values.slug,
    name: values.name,
    status: values.status,
    intakeSource: values.intakeSource,
    breedPrimary: str(values.breedPrimary),
    breedSecondary: str(values.breedSecondary),
    sex: values.sex,
    ageMonths: num(values.ageMonths),
    size: values.size,
    weightLbs:
      typeof values.weightLbs === "number"
        ? values.weightLbs.toString()
        : null,
    color: str(values.color),
    bio: str(values.bio),
    temperamentNotes: str(values.temperamentNotes),
    energyLevel: values.energyLevel,
    goodWithKids: values.goodWithKids,
    goodWithDogs: values.goodWithDogs,
    goodWithCats: values.goodWithCats,
    isHouseTrained: values.isHouseTrained,
    hasSpecialNeeds: values.hasSpecialNeeds,
    specialNeedsNotes: str(values.specialNeedsNotes),
    adoptionFeeCents: values.adoptionFeeCents,
    microchipId: str(values.microchipId),
    isSpayedNeutered: values.isSpayedNeutered,
    shelterCity: str(values.shelterCity),
    shelterState: str(values.shelterState)?.toUpperCase() ?? null,
    shelterZip: str(values.shelterZip),
    holdUntil: values.holdUntil ? new Date(values.holdUntil) : null,
  };
}

export async function createPet(values: PetValues): Promise<PetActionResult> {
  const admin = await requireAdmin();
  const validated = await parseAndValidate(values);
  if (!validated.ok) {
    return {
      ok: false,
      error: validated.error,
      fieldErrors: validated.fieldErrors,
    };
  }

  const data = toPetData(validated.data);
  const existing = await db.pet.findUnique({
    where: { slug: data.slug },
    select: { id: true },
  });
  if (existing) {
    return {
      ok: false,
      error: "A pet with that slug already exists",
      fieldErrors: { slug: "A pet with that slug already exists" },
    };
  }

  const pet = await db.pet.create({ data });
  await db.auditLog.create({
    data: {
      actorId: admin.id,
      action: "pet.created",
      entity: "Pet",
      entityId: pet.id,
      metadata: { slug: pet.slug, name: pet.name },
    },
  });
  revalidatePath("/admin/pets");
  revalidatePath("/adopt");
  revalidateSiteUrls();
  if (pet.status === "AVAILABLE") pingIndexNow([`/adopt/${pet.slug}`, "/adopt"]);
  redirect(`/admin/pets/${pet.id}/edit?created=1`);
}

export async function updatePet(
  petId: string,
  values: PetValues,
): Promise<PetActionResult> {
  const admin = await requireAdmin();
  const validated = await parseAndValidate(values);
  if (!validated.ok) {
    return {
      ok: false,
      error: validated.error,
      fieldErrors: validated.fieldErrors,
    };
  }

  const data = toPetData(validated.data);

  const slugClash = await db.pet.findFirst({
    where: { slug: data.slug, id: { not: petId } },
    select: { id: true },
  });
  if (slugClash) {
    return {
      ok: false,
      error: "A different pet already uses that slug",
      fieldErrors: { slug: "Slug is taken" },
    };
  }

  // A puppy on deposit is controlled by its reservation. Editing it back to
  // AVAILABLE here would relist a dog a family has paid for; the reservation
  // page (cancel / refund / paid in full) is where that status changes.
  if (data.status !== "PENDING" && data.status !== "ADOPTED") {
    const holder = await db.reservation.findFirst({
      where: { petId, state: "DEPOSIT_PAID" },
      select: { reference: true },
    });
    if (holder) {
      return {
        ok: false,
        error: `This puppy is held by reservation ${holder.reference}. Cancel or refund it from the reservation page instead.`,
        fieldErrors: { status: "Held by a deposit" },
      };
    }
  }

  const pet = await db.pet.update({ where: { id: petId }, data });
  await db.auditLog.create({
    data: {
      actorId: admin.id,
      action: "pet.updated",
      entity: "Pet",
      entityId: pet.id,
      metadata: { slug: pet.slug, name: pet.name },
    },
  });
  revalidatePath(`/admin/pets/${pet.id}/edit`);
  revalidatePath("/admin/pets");
  revalidatePath(`/adopt/${pet.slug}`);
  revalidatePath("/adopt");
  revalidateSiteUrls();
  pingIndexNow([`/adopt/${pet.slug}`, "/adopt"]);
  return { ok: true, petId: pet.id };
}

// ─── Photos ────────────────────────────────────────────────────────────────

export async function addPhoto(
  petId: string,
  url: string,
  altText?: string,
  type: "PHOTO" | "VIDEO" = "PHOTO",
): Promise<{ ok: boolean; error?: string }> {
  const admin = await requireAdmin();
  const trimmed = url.trim();
  if (!/^https?:\/\//.test(trimmed)) {
    return { ok: false, error: "URL must start with http(s)://" };
  }
  if (type === "VIDEO" && !/\.(mp4|webm|mov)(\?|$)/i.test(trimmed)) {
    return {
      ok: false,
      error:
        "Video URL must point straight at an .mp4, .webm or .mov file — not a YouTube or Vimeo page.",
    };
  }

  const existing = await db.petMedia.findMany({
    where: { petId },
    select: { id: true, sortOrder: true, type: true, url: true },
  });
  const nextSort =
    existing.reduce((m, p) => Math.max(m, p.sortOrder), -1) + 1;

  // Only one video per pet drives the hover preview, so adding a second
  // replaces the first rather than silently doing nothing.
  if (type === "VIDEO") {
    const previous = existing.filter((m) => m.type === "VIDEO");
    if (previous.length) {
      /* Replacing the video also retires the old file remotely. */
      const rows = await db.petMedia.findMany({
        where: { id: { in: previous.map((m) => m.id) } },
        select: { url: true, type: true },
      });
      await db.petMedia.deleteMany({
        where: { id: { in: previous.map((m) => m.id) } },
      });
      await destroyMany(rows);
    }
  }

  // The primary flag picks the still shown on cards, so a video must never
  // claim it — that would leave the grid with an empty tile.
  const photoCount = existing.filter((m) => m.type === "PHOTO").length;
  const isPrimary = type === "PHOTO" && photoCount === 0;

  await db.petMedia.create({
    data: {
      petId,
      url: trimmed,
      type,
      altText: altText?.trim() || null,
      sortOrder: nextSort,
      isPrimary,
    },
  });
  await db.auditLog.create({
    data: {
      actorId: admin.id,
      action: type === "VIDEO" ? "pet.video.added" : "pet.photo.added",
      entity: "Pet",
      entityId: petId,
    },
  });
  revalidatePath(`/admin/pets/${petId}/edit`);
  revalidatePath(`/admin/pets/${petId}/photos`);
  return { ok: true };
}

export async function deletePhoto(photoId: string) {
  const actor = await requireAdmin();
  if (!can(actor.role, "entity:delete")) {
    return {
      ok: false,
      error: "Only an admin can delete this. Ask an admin.",
    };
  }
  const photo = await db.petMedia.findUnique({
    where: { id: photoId },
    select: { petId: true, isPrimary: true, url: true, type: true },
  });
  if (!photo) return { ok: false, error: "Photo not found" };

  await db.petMedia.delete({ where: { id: photoId } });

  /* Drop the file from R2 too, otherwise deleting from the admin leaves
     orphaned files accruing storage forever. Never throws — a failed remote
     delete must not strand the row. */
  const destroyed = await destroyByUrl(photo.url);
  if (!destroyed.deleted && destroyed.reason && destroyed.reason !== "not a storage URL") {
    console.warn(`[storage] ${photo.url} not removed: ${destroyed.reason}`);
  }

  if (photo.isPrimary) {
    // Promote the next *photo* — handing the primary flag to a video would
    // leave every card for this pet with a blank tile.
    const next = await db.petMedia.findFirst({
      where: { petId: photo.petId, type: "PHOTO" },
      orderBy: { sortOrder: "asc" },
    });
    if (next) {
      await db.petMedia.update({
        where: { id: next.id },
        data: { isPrimary: true },
      });
    }
  }
  revalidatePath(`/admin/pets/${photo.petId}/edit`);
  revalidatePath(`/admin/pets/${photo.petId}/photos`);
  return { ok: true };
}

export async function setPrimaryPhoto(photoId: string) {
  await requireAdmin();
  const photo = await db.petMedia.findUnique({
    where: { id: photoId },
    select: { petId: true, type: true },
  });
  if (!photo) return { ok: false, error: "Photo not found" };
  if (photo.type === "VIDEO") {
    return { ok: false, error: "A video cannot be the primary image." };
  }
  await db.$transaction([
    db.petMedia.updateMany({
      where: { petId: photo.petId },
      data: { isPrimary: false },
    }),
    db.petMedia.update({
      where: { id: photoId },
      data: { isPrimary: true },
    }),
  ]);
  revalidatePath(`/admin/pets/${photo.petId}/edit`);
  revalidatePath(`/admin/pets/${photo.petId}/photos`);
  return { ok: true };
}

// ─── Medical & vaccinations ────────────────────────────────────────────────

export async function addMedicalRecord(
  petId: string,
  values: {
    type:
      | "EXAM"
      | "TREATMENT"
      | "SURGERY"
      | "MEDICATION"
      | "NOTE"
      | "OTHER";
    title: string;
    notes?: string;
    vetName?: string;
    recordedAt?: string;
  },
) {
  const admin = await requireAdmin();
  if (!values.title.trim()) {
    return { ok: false, error: "Title is required" };
  }
  await db.medicalRecord.create({
    data: {
      petId,
      type: values.type,
      title: values.title.trim(),
      notes: values.notes?.trim() || null,
      vetName: values.vetName?.trim() || null,
      recordedAt: values.recordedAt
        ? new Date(values.recordedAt)
        : new Date(),
    },
  });
  await db.auditLog.create({
    data: {
      actorId: admin.id,
      action: "pet.medical.added",
      entity: "Pet",
      entityId: petId,
    },
  });
  revalidatePath(`/admin/pets/${petId}/medical`);
  await revalidatePetPage(petId);
  return { ok: true };
}

export async function deleteMedicalRecord(recordId: string) {
  const actor = await requireAdmin();
  if (!can(actor.role, "entity:delete")) {
    return {
      ok: false,
      error: "Only an admin can delete this. Ask an admin.",
    };
  }
  const record = await db.medicalRecord.findUnique({
    where: { id: recordId },
    select: { petId: true },
  });
  if (!record) return { ok: false, error: "Record not found" };
  await db.medicalRecord.delete({ where: { id: recordId } });
  revalidatePath(`/admin/pets/${record.petId}/medical`);
  return { ok: true };
}

export async function addVaccination(
  petId: string,
  values: {
    vaccine: string;
    administeredAt: string;
    dueAt?: string;
    lotNumber?: string;
  },
) {
  const admin = await requireAdmin();
  if (!values.vaccine.trim()) {
    return { ok: false, error: "Vaccine name is required" };
  }
  if (!values.administeredAt) {
    return { ok: false, error: "Date administered is required" };
  }
  await db.vaccinationRecord.create({
    data: {
      petId,
      vaccine: values.vaccine.trim(),
      administeredAt: new Date(values.administeredAt),
      dueAt: values.dueAt ? new Date(values.dueAt) : null,
      lotNumber: values.lotNumber?.trim() || null,
    },
  });
  await db.auditLog.create({
    data: {
      actorId: admin.id,
      action: "pet.vaccination.added",
      entity: "Pet",
      entityId: petId,
    },
  });
  revalidatePath(`/admin/pets/${petId}/medical`);
  await revalidatePetPage(petId);
  return { ok: true };
}

export async function deleteVaccination(recordId: string) {
  const actor = await requireAdmin();
  if (!can(actor.role, "entity:delete")) {
    return {
      ok: false,
      error: "Only an admin can delete this. Ask an admin.",
    };
  }
  const record = await db.vaccinationRecord.findUnique({
    where: { id: recordId },
    select: { petId: true },
  });
  if (!record) return { ok: false, error: "Record not found" };
  await db.vaccinationRecord.delete({ where: { id: recordId } });
  revalidatePath(`/admin/pets/${record.petId}/medical`);
  return { ok: true };
}

/** Public puppy pages are keyed by slug, not id. */
async function revalidatePetPage(petId: string) {
  const pet = await db.pet.findUnique({
    where: { id: petId },
    select: { slug: true },
  });
  if (pet) revalidatePath(`/adopt/${pet.slug}`);
}
