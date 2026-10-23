"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";
import { Prisma } from "@prisma/client";
import { db } from "@/lib/db";
import { requireAdmin, can } from "@/lib/admin";
import { slugify } from "@/lib/utils";

export type CampaignState = { status: "idle" } | { status: "saved"; slug: string } | { status: "error"; message: string };

const tag = (label: string) =>
  z
    .string()
    .trim()
    .min(1, `Enter the ${label}`)
    .max(60)
    .transform((v) => slugify(v).replace(/-/g, "_"));

const schema = z.object({
  name: z.string().trim().min(2, "Name the link").max(80),
  slug: z.string().trim().max(40).optional(),
  destination: z
    .string()
    .trim()
    .min(1)
    .max(200)
    .transform((v) => {
      // Accept a full site URL or a path; always store a path on this site.
      try {
        const u = new URL(v);
        return `${u.pathname}${u.search}` || "/";
      } catch {
        return v.startsWith("/") ? v : `/${v}`;
      }
    }),
  utmSource: tag("source"),
  utmMedium: tag("medium"),
  utmContent: z.string().trim().max(60).optional(),
  purpose: z.string().trim().max(300).optional(),
});

export async function createCampaign(_prev: CampaignState, formData: FormData): Promise<CampaignState> {
  const admin = await requireAdmin();
  if (!can(admin.role, "content:write")) return { status: "error", message: "You can't create campaign links." };
  const parsed = schema.safeParse(Object.fromEntries(formData));
  if (!parsed.success) return { status: "error", message: parsed.error.issues[0]?.message ?? "Check the form." };
  const v = parsed.data;
  const slug = slugify(v.slug || v.name).slice(0, 40) || `link-${Date.now().toString(36)}`;
  try {
    await db.campaign.create({
      data: {
        slug,
        name: v.name,
        destination: v.destination,
        utmSource: v.utmSource,
        utmMedium: v.utmMedium,
        utmCampaign: slug.replace(/-/g, "_"),
        utmContent: v.utmContent || null,
        purpose: v.purpose || null,
        createdById: admin.id,
      },
    });
  } catch (err) {
    if (err instanceof Prisma.PrismaClientKnownRequestError && err.code === "P2002") {
      return { status: "error", message: `/r/${slug} is already taken — choose another short name.` };
    }
    throw err;
  }
  revalidatePath("/admin/campaigns");
  return { status: "saved", slug };
}

export async function setCampaignArchived(id: string, archived: boolean) {
  const admin = await requireAdmin();
  if (!can(admin.role, "content:write")) return;
  await db.campaign.update({ where: { id }, data: { archived } });
  revalidatePath("/admin/campaigns");
}
