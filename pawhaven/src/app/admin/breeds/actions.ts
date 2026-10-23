"use server";

import { pingIndexNow } from "@/lib/indexnow";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { z } from "zod";
import { Prisma } from "@prisma/client";
import { db } from "@/lib/db";
import { requireAdmin, can } from "@/lib/admin";
import { refreshBreedPrograms } from "@/lib/breed-programs-store";
import { slugify } from "@/lib/utils";

export type BreedFormState =
  | { status: "idle" }
  | { status: "error"; message: string; fieldErrors?: Record<string, string> };

const compat = z.enum(["YES", "NO", "UNKNOWN", "WITH_TRAINING"]);
const dollars = z
  .string()
  .trim()
  .regex(/^\d[\d,]*(\.\d{1,2})?$/, "Enter an amount, e.g. 3500")
  .transform((v) => Math.round(parseFloat(v.replace(/,/g, "")) * 100));
const lines = z
  .string()
  .transform((v) => v.split("\n").map((l) => l.trim()).filter(Boolean));

const schema = z
  .object({
    breed: z.string().trim().min(2, "Enter the breed name").max(60),
    slug: z
      .string()
      .trim()
      .max(60)
      .transform((v) => slugify(v))
      .optional(),
    label: z.string().trim().max(60).optional(),
    tagline: z.string().trim().min(10, "One sentence, at least 10 characters").max(200),
    size: z.enum(["TOY", "SMALL", "MEDIUM", "LARGE", "GIANT"]),
    energyLevel: z.enum(["LOW", "MEDIUM", "HIGH", "VERY_HIGH"]),
    goodWithKids: compat,
    goodWithDogs: compat,
    goodWithCats: compat,
    priceMin: dollars,
    priceMax: dollars,
    parentHealthTests: lines.refine((v) => v.length > 0, "List at least one test"),
    realityCheck: z.string().transform((v, ctx) => {
      try {
        const parsed = z
          .array(z.object({ title: z.string().trim(), body: z.string().trim() }))
          .parse(JSON.parse(v || "[]"));
        return parsed.filter((r) => r.title && r.body);
      } catch {
        ctx.addIssue({ code: "custom", message: "Could not read the list" });
        return z.NEVER;
      }
    }),
    origin: z.string().trim().max(200).optional(),
    height: z.string().trim().max(80).optional(),
    weight: z.string().trim().max(80).optional(),
    lifespan: z.string().trim().max(80).optional(),
    coat: z.string().trim().max(160).optional(),
    temperament: z.string().trim().max(160).optional(),
    published: z.string().optional(),
    sortOrder: z.coerce.number().int().min(0).max(9999).default(0),
  })
  .refine((v) => v.priceMax >= v.priceMin, {
    path: ["priceMax"],
    message: "Must be at least the lowest price",
  });

function toData(v: z.infer<typeof schema>) {
  const temperament = (v.temperament ?? "")
    .split(",")
    .map((t) => t.trim())
    .filter(Boolean);
  const hasProfile = [v.origin, v.height, v.weight, v.lifespan, v.coat].some(Boolean) || temperament.length;
  return {
    breed: v.breed,
    slug: v.slug || slugify(v.breed),
    label: v.label || v.breed,
    tagline: v.tagline,
    size: v.size,
    energyLevel: v.energyLevel,
    goodWithKids: v.goodWithKids,
    goodWithDogs: v.goodWithDogs,
    goodWithCats: v.goodWithCats,
    priceMinCents: v.priceMin,
    priceMaxCents: v.priceMax,
    parentHealthTests: v.parentHealthTests,
    realityCheck: v.realityCheck as Prisma.InputJsonValue,
    profile: hasProfile
      ? ({
          origin: v.origin ?? "",
          height: v.height ?? "",
          weight: v.weight ?? "",
          lifespan: v.lifespan ?? "",
          coat: v.coat ?? "",
          temperament,
        } as Prisma.InputJsonValue)
      : Prisma.DbNull,
    published: v.published === "on",
    sortOrder: v.sortOrder,
  };
}

function fieldErrors(error: z.ZodError) {
  const out: Record<string, string> = {};
  for (const issue of error.issues) out[String(issue.path[0])] ??= issue.message;
  return out;
}

/** Every page that renders breed data, plus the layout (nav, footer, FAQ). */
async function publishChanges(slugs: string[]) {
  await refreshBreedPrograms(true);
  revalidatePath("/", "layout");
  for (const s of slugs) revalidatePath(`/breeds/${s}`);
  // Cached machine-readable lists, so search engines see the change now.
  for (const p of ["/sitemap.xml", "/urls.txt", "/llms.txt"]) revalidatePath(p);
  pingIndexNow(["/breeds", ...slugs.map((s) => `/breeds/${s}`)]);
}

async function guard() {
  const admin = await requireAdmin();
  if (!can(admin.role, "taxonomy:write")) return { admin, denied: true as const };
  return { admin, denied: false as const };
}

export async function saveBreed(
  id: string | null,
  _prev: BreedFormState,
  formData: FormData,
): Promise<BreedFormState> {
  const { admin, denied } = await guard();
  if (denied) return { status: "error", message: "Only an admin can change breed programs." };

  const parsed = schema.safeParse(Object.fromEntries(formData));
  if (!parsed.success) {
    return { status: "error", message: "Check the highlighted fields.", fieldErrors: fieldErrors(parsed.error) };
  }
  const data = toData(parsed.data);

  try {
    if (id) {
      const before = await db.breedProgram.findUnique({ where: { id } });
      if (!before) return { status: "error", message: "That breed no longer exists." };
      await db.$transaction(async (tx) => {
        await tx.breedProgram.update({ where: { id }, data: { ...data, updatedById: admin.id } });
        // Puppies are grouped by name, so a rename carries them along.
        if (before.breed !== data.breed) {
          await tx.pet.updateMany({ where: { breedPrimary: before.breed }, data: { breedPrimary: data.breed } });
        }
        await tx.auditLog.create({
          data: {
            actorId: admin.id,
            action: "breed.updated",
            entity: "BreedProgram",
            entityId: id,
            metadata: { breed: data.breed, renamedFrom: before.breed !== data.breed ? before.breed : undefined },
          },
        });
      });
      await publishChanges([before.slug, data.slug]);
    } else {
      const created = await db.breedProgram.create({ data: { ...data, updatedById: admin.id } });
      await db.auditLog.create({
        data: { actorId: admin.id, action: "breed.created", entity: "BreedProgram", entityId: created.id, metadata: { breed: data.breed } },
      });
      await publishChanges([data.slug]);
    }
  } catch (err) {
    if (err instanceof Prisma.PrismaClientKnownRequestError && err.code === "P2002") {
      const target = String((err.meta?.target as string[] | undefined)?.[0] ?? "");
      return {
        status: "error",
        message: "Another breed already uses that name or web address.",
        fieldErrors: target.includes("slug") ? { slug: "Already in use" } : { breed: "Already in use" },
      };
    }
    throw err;
  }
  redirect("/admin/breeds?saved=1");
}

export async function setBreedPublished(id: string, published: boolean) {
  const { admin, denied } = await guard();
  if (denied) return;
  const row = await db.breedProgram.update({ where: { id }, data: { published, updatedById: admin.id } });
  await db.auditLog.create({
    data: { actorId: admin.id, action: published ? "breed.published" : "breed.hidden", entity: "BreedProgram", entityId: id },
  });
  await publishChanges([row.slug]);
  revalidatePath("/admin/breeds");
}

/** Swap sort position with the neighbour above (-1) or below (+1). */
export async function moveBreed(id: string, direction: -1 | 1) {
  const { denied } = await guard();
  if (denied) return;
  const rows = await db.breedProgram.findMany({ orderBy: [{ sortOrder: "asc" }, { breed: "asc" }] });
  const i = rows.findIndex((r) => r.id === id);
  const j = i + direction;
  if (i < 0 || j < 0 || j >= rows.length) return;
  const order = rows.map((r) => r.id);
  [order[i], order[j]] = [order[j], order[i]];
  await db.$transaction(order.map((rid, n) => db.breedProgram.update({ where: { id: rid }, data: { sortOrder: n * 10 } })));
  await publishChanges([]);
  revalidatePath("/admin/breeds");
}

/** Only a breed with no puppies can be deleted; otherwise hide it. */
export async function deleteBreed(id: string): Promise<{ ok: boolean; message?: string }> {
  const admin = await requireAdmin();
  if (!can(admin.role, "taxonomy:write") || !can(admin.role, "entity:delete")) {
    return { ok: false, message: "Only an admin can delete a breed." };
  }
  const row = await db.breedProgram.findUnique({ where: { id } });
  if (!row) return { ok: true };
  const pets = await db.pet.count({ where: { breedPrimary: row.breed } });
  if (pets > 0) {
    return { ok: false, message: `${pets} puppies are listed as ${row.breed}. Hide the breed instead, or move them first.` };
  }
  await db.breedProgram.delete({ where: { id } });
  await db.auditLog.create({
    data: { actorId: admin.id, action: "breed.deleted", entity: "BreedProgram", entityId: id, metadata: { breed: row.breed, slug: row.slug } },
  });
  await publishChanges([row.slug]);
  revalidatePath("/admin/breeds");
  return { ok: true };
}
