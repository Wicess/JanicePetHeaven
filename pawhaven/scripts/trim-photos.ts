/**
 * Trims every pet down to a maximum number of photos.
 *
 *   npm run media:trim              # keep 10 photos per pet
 *   npm run media:trim -- --max 8
 *   npm run media:trim -- --dry
 *
 * Keeps the lowest sortOrder photos (the primary is always sortOrder 0, so it
 * survives), drops the rest from PetMedia, and deletes the local files. Videos
 * are never touched.
 */
import { PrismaClient } from "@prisma/client";
import { unlink, stat } from "node:fs/promises";
import { existsSync } from "node:fs";
import path from "node:path";

const prisma = new PrismaClient();
const DRY = process.argv.includes("--dry");
const MAX = (() => {
  const i = process.argv.indexOf("--max");
  const n = i >= 0 ? Number(process.argv[i + 1]) : NaN;
  return Number.isFinite(n) && n > 0 ? n : 10;
})();

const PUBLIC = path.join(process.cwd(), "public");

async function main() {
  const pets = await prisma.pet.findMany({
    select: {
      id: true,
      name: true,
      media: {
        where: { type: "PHOTO" },
        orderBy: { sortOrder: "asc" },
        select: { id: true, url: true },
      },
    },
    orderBy: { name: "asc" },
  });

  let removed = 0;
  let freed = 0;

  for (const pet of pets) {
    const excess = pet.media.slice(MAX);
    if (!excess.length) {
      console.log(`  ${pet.name.padEnd(10)} ${String(pet.media.length).padStart(3)} photos — ok`);
      continue;
    }
    console.log(
      `  ${pet.name.padEnd(10)} ${String(pet.media.length).padStart(3)} photos → keeping ${MAX}, dropping ${excess.length}`,
    );
    if (DRY) continue;

    for (const m of excess) {
      const f = path.join(PUBLIC, m.url);
      if (!m.url.includes("res.cloudinary.com") && existsSync(f)) {
        freed += (await stat(f)).size;
        await unlink(f).catch(() => {});
      }
    }
    await prisma.petMedia.deleteMany({ where: { id: { in: excess.map((m) => m.id) } } });
    removed += excess.length;
  }

  if (DRY) {
    console.log("\n--dry: nothing removed.");
  } else {
    console.log(`\nremoved ${removed} photo rows, freed ${(freed / 1024 / 1024).toFixed(1)} MB`);
    console.log(`photos now: ${await prisma.petMedia.count({ where: { type: "PHOTO" } })}`);
    console.log(`videos now: ${await prisma.petMedia.count({ where: { type: "VIDEO" } })}`);
  }
  await prisma.$disconnect();
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
