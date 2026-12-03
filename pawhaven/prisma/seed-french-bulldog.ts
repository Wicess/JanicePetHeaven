/**
 * Full database reset, rebuilt around the French Bulldog program.
 *
 *   npm run db:reset:frenchie
 *
 * This TRUNCATEs every table and seeds one breed, which is what you want when
 * starting the catalogue over. To add breeds to an existing database without
 * destroying anything, use `npm run db:seed:breeds` instead — the actual
 * seeding logic is shared between them (see ./seed-breed-program.ts), so the
 * two can never produce differently-shaped data.
 *
 * Media is Pexels — licensed for commercial use, no attribution. Run
 * `npm run media:download` afterwards to self-host it.
 */

import { PrismaClient } from "@prisma/client";
import { BREED_PROGRAMS } from "./data/puppies";
import { seedBreedProgram } from "./seed-breed-program";

const db = new PrismaClient();

const PROGRAM_SLUG = "french-bulldog";

/**
 * TRUNCATE every table Prisma owns, discovered from the catalogue rather than
 * hardcoded so a new model cannot silently survive the reset. CASCADE handles
 * the foreign keys, so declaration order does not matter.
 */
async function wipe() {
  const rows = await db.$queryRaw<{ tablename: string }[]>`
    SELECT tablename FROM pg_tables
    WHERE schemaname = 'public' AND tablename <> '_prisma_migrations'
  `;
  if (!rows.length) return;

  const list = rows.map((r) => `"public"."${r.tablename}"`).join(", ");
  await db.$executeRawUnsafe(`TRUNCATE TABLE ${list} RESTART IDENTITY CASCADE`);
  console.log(`Wiped ${rows.length} tables.`);
}

async function main() {
  await wipe();

  const program = BREED_PROGRAMS.find((b) => b.slug === PROGRAM_SLUG);
  if (!program) throw new Error(`No breed program "${PROGRAM_SLUG}"`);

  /*
   * Admin access has to survive the wipe or /admin locks everyone out. The
   * password is deliberately NOT set here — `npm run admin:password` is the
   * only path that sets one, so a reset can never leave a known-credential
   * account behind.
   */
  await db.user.create({
    data: {
      email: "admin@janicepetheaven.com",
      name: "Janice Pet Heaven Admin",
      role: "ADMIN",
    },
  });

  const r = await seedBreedProgram(db, program);

  console.log(
    [
      "",
      `${r.breed} seeded.`,
      `  puppies:      ${r.puppies}`,
      `  photos:       ${r.photoSlots} slots, ${r.photosUsed}/${r.poolSize} of the pool used`,
      `  videos:       ${r.videos}`,
      `  vaccinations: ${r.vaccinations}`,
      `  medical:      ${r.medical}`,
      "",
      "Set an admin password before signing in:",
      "  npm run admin:password -- admin@janicepetheaven.com '<a-long-passphrase>'",
      "",
      "Then add the other breeds without wiping:",
      "  npm run db:seed:breeds",
      "",
    ].join("\n"),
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
