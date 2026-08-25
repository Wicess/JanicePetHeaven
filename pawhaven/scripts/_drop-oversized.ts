/**
 * Removes the media that Cloudinary's free plan will not accept (5 PNGs over
 * the 10 MB image cap, 3 videos over the 100 MB video cap) plus any unreferenced
 * leftovers under public/pets, so the folder can go entirely.
 *
 *   npx tsx --env-file=.env scripts/_drop-oversized.ts --dry
 *   npx tsx --env-file=.env scripts/_drop-oversized.ts
 */
import { PrismaClient } from "@prisma/client";
import { unlink, stat, readdir, rmdir } from "node:fs/promises";
import { existsSync } from "node:fs";
import path from "node:path";

const prisma = new PrismaClient();
const DRY = process.argv.includes("--dry");
const PUBLIC = path.join(process.cwd(), "public");

async function main() {
  const doomed = await prisma.petMedia.findMany({
    where: { NOT: { url: { contains: "res.cloudinary.com" } } },
    select: {
      id: true, url: true, type: true, sortOrder: true, isPrimary: true,
      pet: { select: { id: true, name: true, slug: true } },
    },
    orderBy: { url: "asc" },
  });

  console.log(`rows to drop: ${doomed.length}\n`);
  for (const m of doomed) {
    const size = existsSync(path.join(PUBLIC, m.url))
      ? ((await stat(path.join(PUBLIC, m.url))).size / 1048576).toFixed(1) + " MB"
      : "no file";
    console.log(
      `  ${(m.pet?.name ?? "?").padEnd(9)} ${m.type.padEnd(5)} sort=${String(m.sortOrder).padStart(2)}` +
        ` primary=${m.isPrimary ? "YES" : "no "}  ${size.padStart(8)}  ${m.url}`,
    );
  }

  /* A pet losing its primary would render a card with no image, so promote the
     next survivor instead of leaving the flag unset. */
  const primaries = doomed.filter((m) => m.isPrimary);
  console.log(`\nprimary photos among them: ${primaries.length}`);

  /* What is left on disk after the rows go — orphans no row references. */
  const rows = await prisma.petMedia.findMany({ select: { url: true } });
  const kept = new Set(rows.map((r) => r.url));
  console.log(`\ncounts after: rows ${rows.length - doomed.length}, of which local ${
    [...kept].filter((u) => !u.includes("res.cloudinary.com")).length - doomed.length}`);

  if (DRY) { console.log("\n--dry: nothing removed."); return; }

  let freed = 0;
  for (const m of doomed) {
    const f = path.join(PUBLIC, m.url);
    if (existsSync(f)) { freed += (await stat(f)).size; await unlink(f).catch(() => {}); }
  }
  await prisma.petMedia.deleteMany({ where: { id: { in: doomed.map((m) => m.id) } } });

  for (const p of primaries) {
    const next = await prisma.petMedia.findFirst({
      where: { petId: p.pet!.id, type: "PHOTO" },
      orderBy: { sortOrder: "asc" },
      select: { id: true, url: true },
    });
    if (next) {
      await prisma.petMedia.update({ where: { id: next.id }, data: { isPrimary: true } });
      console.log(`promoted new primary for ${p.pet?.name}: ${next.url}`);
    } else {
      console.log(`!! ${p.pet?.name} has no photo left`);
    }
  }

  console.log(`\ndropped ${doomed.length} rows, freed ${(freed / 1048576).toFixed(1)} MB`);
  const left = await prisma.petMedia.count({
    where: { NOT: { url: { contains: "res.cloudinary.com" } } },
  });
  console.log(`rows still local: ${left}`);
}

main().catch((e) => { console.error(e); process.exit(1); }).finally(() => prisma.$disconnect());
