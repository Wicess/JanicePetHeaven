"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";
import { db } from "@/lib/db";
import { requireAdmin, can } from "@/lib/admin";
import { refreshKennelSettings } from "@/lib/kennel-settings";

export type SettingsState =
  | { status: "idle" }
  | { status: "saved" }
  | { status: "error"; message: string; fieldErrors?: Record<string, string> };

const optional = (max: number) =>
  z
    .string()
    .trim()
    .max(max)
    .transform((v) => (v === "" ? null : v));

const schema = z.object({
  legalName: optional(120),
  usdaLicence: optional(40),
  statePermit: optional(120),
  phone: optional(40).refine(
    (v) => v === null || /^[+()\d\s.-]{7,}$/.test(v),
    "Use digits, spaces and + ( ) - only",
  ),
  streetAddress: optional(160),
  addressLocality: optional(80),
  addressRegion: optional(2).refine(
    (v) => v === null || /^[A-Za-z]{2}$/.test(v),
    "Two-letter state code, e.g. NC",
  ),
  postalCode: optional(10).refine(
    (v) => v === null || /^\d{5}(-\d{4})?$/.test(v),
    "5-digit ZIP, e.g. 28173",
  ),
});

/**
 * Saves the business details shown across the site, emails, the PDF pack
 * and Google's business data. Empty fields fall back to the defaults in
 * lib/kennel.ts. ADMIN only (config:write).
 */
export async function saveKennelSettings(
  _prev: SettingsState,
  formData: FormData,
): Promise<SettingsState> {
  const admin = await requireAdmin();
  if (!can(admin.role, "config:write")) {
    return { status: "error", message: "Only an admin can change these details." };
  }

  const parsed = schema.safeParse(Object.fromEntries(formData));
  if (!parsed.success) {
    const fieldErrors: Record<string, string> = {};
    for (const issue of parsed.error.issues) {
      const key = String(issue.path[0]);
      fieldErrors[key] ??= issue.message;
    }
    return { status: "error", message: "Please check the highlighted fields.", fieldErrors };
  }

  const data = {
    ...parsed.data,
    addressRegion: parsed.data.addressRegion?.toUpperCase() ?? null,
    updatedById: admin.id,
  };

  try {
    await db.kennelSettings.upsert({
      where: { id: "default" },
      create: { id: "default", ...data },
      update: data,
    });
  } catch (err) {
    console.error("[settings] save failed", err);
    return {
      status: "error",
      message:
        "Could not save. If this is the first time, the database needs its latest migration: run `npm run db:deploy`.",
    };
  }

  await db.auditLog
    .create({
      data: {
        actorId: admin.id,
        action: "settings.kennel_updated",
        entity: "KennelSettings",
        entityId: "default",
        metadata: parsed.data,
      },
    })
    .catch(() => undefined);

  // Update this server's copy now, then rebuild every cached page so the
  // footer, puppy pages and schema show the new details.
  await refreshKennelSettings(true);
  revalidatePath("/", "layout");
  return { status: "saved" };
}
