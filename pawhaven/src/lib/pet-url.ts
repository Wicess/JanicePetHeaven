import { cache } from "react";
import { db } from "@/lib/db";

export { petPath, petUrlSlug } from "@/lib/pet-path";

/**
 * The stored slug an /adopt/<param> address points at. The stored slug is
 * always a leading run of the param's words; the longest one that exists
 * wins, so "fred-poodle-…" is Fred the Poodle and "fred-…" is Fred the
 * French Bulldog. Callers load the pet by it, then compare petUrlSlug(pet)
 * with the param and redirect when they differ. cache(): metadata and page
 * share one lookup per request.
 */
export const resolvePetSlug = cache(async (param: string): Promise<string | null> => {
  const parts = decodeURIComponent(param).toLowerCase().split("-").slice(0, 12);
  const candidates = parts.map((_, i) => parts.slice(0, i + 1).join("-"));
  const rows = await db.pet.findMany({ where: { slug: { in: candidates } }, select: { slug: true } });
  if (!rows.length) return null;
  return rows.reduce((a, b) => (b.slug.length > a.slug.length ? b : a)).slug;
});
