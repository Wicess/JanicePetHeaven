import "server-only";
import type { BreedProgram as BreedProgramRow } from "@prisma/client";
import { db } from "@/lib/db";
import {
  applyBreedPrograms,
  DEFAULT_BREED_PROGRAMS,
  type BreedProfile,
  type BreedProgramMeta,
  type RealityCheck,
} from "@/lib/breed-programs";

/**
 * Keeps BREED_PROGRAMS in step with the BreedProgram table an admin edits at
 * /admin/breeds — the same pattern as kennel-settings.ts.
 *
 * Five minutes between reads: breeds change a few times a year, and every
 * avoided query is time Neon can spend asleep. Saves in the admin refresh
 * immediately (force), so the owner never waits on the TTL.
 */
const TTL_MS = 5 * 60_000;
let loadedAt = 0;
let inflight: Promise<void> | null = null;

export function rowToProgram(row: BreedProgramRow): BreedProgramMeta {
  return {
    slug: row.slug,
    breed: row.breed,
    label: row.label,
    tagline: row.tagline,
    size: row.size,
    energyLevel: row.energyLevel,
    goodWithKids: row.goodWithKids,
    goodWithDogs: row.goodWithDogs,
    goodWithCats: row.goodWithCats,
    priceRangeCents: [row.priceMinCents, row.priceMaxCents],
    parentHealthTests: row.parentHealthTests,
    realityCheck: Array.isArray(row.realityCheck)
      ? (row.realityCheck as unknown as RealityCheck[])
      : [],
    profile: (row.profile as unknown as BreedProfile | null) ?? undefined,
  };
}

export async function refreshBreedPrograms(force = false): Promise<void> {
  if (!force && Date.now() - loadedAt < TTL_MS) return;
  if (inflight) return inflight;
  inflight = (async () => {
    try {
      const rows = await db.breedProgram.findMany({
        where: { published: true },
        orderBy: [{ sortOrder: "asc" }, { breed: "asc" }],
      });
      // An empty table means "not seeded", not "sell nothing": keep the
      // built-in programs rather than blanking every breed page.
      const total = rows.length ? rows.length : await db.breedProgram.count();
      applyBreedPrograms(total === 0 ? DEFAULT_BREED_PROGRAMS : rows.map(rowToProgram));
      loadedAt = Date.now();
    } catch (err) {
      // Table not migrated yet, or the database is unreachable: keep the
      // current list and retry soon rather than failing the page.
      if (loadedAt === 0) {
        console.warn(
          "[breed-programs] could not load from the database; using built-in programs",
          err instanceof Error ? err.message : err,
        );
      }
      loadedAt = Date.now() - TTL_MS + 30_000;
    } finally {
      inflight = null;
    }
  })();
  return inflight;
}
