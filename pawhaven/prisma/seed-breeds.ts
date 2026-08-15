/**
 * Seeds breed programs into an existing database. Does NOT wipe.
 *
 *   npm run db:seed:breeds                        # all four
 *   npm run db:seed:breeds -- german-shepherd     # just one
 *   npm run db:seed:breeds -- labrador-retriever golden-retriever
 *
 * Idempotent — pets upsert by slug and their media and health records are
 * rebuilt, so running it twice leaves the same rows. Use
 * `npm run db:reset:frenchie` when you actually want the database emptied.
 */

import { PrismaClient } from "@prisma/client";
import { BREED_PROGRAMS } from "./data/puppies";
import {
  seedBreedProgram,
  poolStrain,
  PHOTOS_PER_PUPPY,
  type SeedResult,
} from "./seed-breed-program";

const db = new PrismaClient();

function pad(v: string | number, n: number) {
  return String(v).padEnd(n);
}

async function main() {
  const requested = process.argv.slice(2);
  const programs = requested.length
    ? BREED_PROGRAMS.filter((p) => requested.includes(p.slug))
    : BREED_PROGRAMS;

  if (!programs.length) {
    console.error(
      `No matching breed programs. Known slugs:\n  ${BREED_PROGRAMS.map((p) => p.slug).join("\n  ")}`,
    );
    process.exit(1);
  }

  const results: SeedResult[] = [];
  for (const program of programs) {
    process.stdout.write(`Seeding ${program.breed}… `);
    const result = await seedBreedProgram(db, program);
    results.push(result);
    console.log(`${result.puppies} puppies.`);
  }

  console.log(
    `\n${pad("BREED", 22)}${pad("PUPS", 6)}${pad("PHOTOS", 14)}${pad("VIDEOS", 8)}${pad("VAX", 6)}${pad("MEDICAL", 8)}`,
  );
  for (const r of results) {
    console.log(
      pad(r.breed, 22) +
        pad(r.puppies, 6) +
        pad(`${r.photosUsed}/${r.poolSize} used`, 14) +
        pad(r.videos, 8) +
        pad(r.vaccinations, 6) +
        pad(r.medical, 8),
    );
  }

  /*
   * Thin pools are the real quality issue across the other three breeds, and
   * they are invisible in a row count — the seed "succeeds" either way. A pool
   * that has to cover more slots than it has photos means the same dog appears
   * on several puppies' pages, which is exactly what a careful buyer notices
   * and exactly what the site's own copy tells them to check for.
   */
  console.log("\nPhoto pool strain:");
  for (const r of results) {
    const strain = poolStrain(r.poolSize, r.photoSlots);
    const flag =
      strain.reuseFactor > 3
        ? "  <-- heavy repetition, needs more photos"
        : strain.reuseFactor > 2
          ? "  <-- noticeable repetition"
          : "";
    console.log(
      `  ${pad(r.breed, 22)}${r.poolSize} photos over ${r.photoSlots} slots ` +
        `= ${strain.reuseFactor.toFixed(1)}x reuse${flag}`,
    );
    if (r.poolSize < r.puppies) {
      console.log(
        `      WARNING: fewer photos (${r.poolSize}) than puppies (${r.puppies}) — ` +
          `primary images cannot all be unique, so the grid will show duplicates.`,
      );
    }
    if (r.poolSize < PHOTOS_PER_PUPPY) {
      console.log(
        `      WARNING: pool smaller than one gallery (${PHOTOS_PER_PUPPY}) — ` +
          `individual puppies will repeat photos within their own gallery.`,
      );
    }
  }

  const totals = results.reduce(
    (acc, r) => ({
      puppies: acc.puppies + r.puppies,
      vaccinations: acc.vaccinations + r.vaccinations,
      medical: acc.medical + r.medical,
    }),
    { puppies: 0, vaccinations: 0, medical: 0 },
  );
  console.log(
    `\nTotal: ${totals.puppies} puppies, ${totals.vaccinations} vaccination records, ${totals.medical} medical records.\n`,
  );
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await db.$disconnect();
  });
