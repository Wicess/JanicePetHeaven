/**
 * Adds a built-in breed program (src/lib/breed-programs.ts) to the
 * BreedProgram table, after the existing ones. Insert only: a program already
 * in the table is left exactly as the admin last saved it.
 *
 *   npx tsx --env-file=.env scripts/add-breed-program.ts dachshund
 */
import { PrismaClient, type Prisma } from "@prisma/client";
import { DEFAULT_BREED_PROGRAMS } from "../src/lib/breed-programs";

async function main() {
  const slug = process.argv[2];
  const p = DEFAULT_BREED_PROGRAMS.find((b) => b.slug === slug);
  if (!p) throw new Error(`No built-in program "${slug}"`);
  const db = new PrismaClient();
  try {
    const existing = await db.breedProgram.findFirst({ where: { OR: [{ slug }, { breed: p.breed }] } });
    if (existing) {
      console.log(`"${p.breed}" is already in the table; left unchanged.`);
      return;
    }
    const last = await db.breedProgram.aggregate({ _max: { sortOrder: true } });
    await db.breedProgram.create({
      data: {
        slug: p.slug,
        breed: p.breed,
        label: p.label,
        tagline: p.tagline,
        size: p.size,
        energyLevel: p.energyLevel,
        goodWithKids: p.goodWithKids,
        goodWithDogs: p.goodWithDogs,
        goodWithCats: p.goodWithCats,
        priceMinCents: p.priceRangeCents[0],
        priceMaxCents: p.priceRangeCents[1],
        parentHealthTests: p.parentHealthTests,
        realityCheck: p.realityCheck as unknown as Prisma.InputJsonValue,
        profile: (p.profile ?? undefined) as unknown as Prisma.InputJsonValue | undefined,
        published: true,
        sortOrder: (last._max.sortOrder ?? 0) + 10,
      },
    });
    console.log(`Added "${p.breed}" (/breeds/${p.slug}).`);
  } finally {
    await db.$disconnect();
  }
}
main();
