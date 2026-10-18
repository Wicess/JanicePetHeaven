/**
 * Read-only pre-flight for deleting public/pets.
 *
 * Prints the state of every column that can hold a media path, and dumps the
 * hosted URLs so the caller can HTTP-check them (node's fetch is unreliable
 * behind some proxies; curl is not).
 *
 *   npx tsx --env-file=.env scripts/_verify-hosted.ts <out.tsv>
 */
import { PrismaClient } from "@prisma/client";
import { writeFileSync } from "node:fs";

const prisma = new PrismaClient();
const OUT = process.argv[2];
const HOSTED = new URL(process.env.R2_PUBLIC_URL!).host;

async function main() {
  const rows = await prisma.petMedia.findMany({
    select: { id: true, url: true, type: true, pet: { select: { slug: true } } },
    orderBy: { id: "asc" },
  });

  const hosted = rows.filter((r) => r.url.includes(HOSTED));
  const local = rows.filter((r) => !r.url.includes(HOSTED));

  console.log(`PetMedia rows  : ${rows.length}`);
  console.log(`  on R2        : ${hosted.length}`);
  console.log(`  still local  : ${local.length}`);
  local.slice(0, 40).forEach((r) => console.log(`   LOCAL  ${r.pet?.slug ?? "?"}  ${r.type}  ${r.url}`));
  if (local.length > 40) console.log(`   … and ${local.length - 40} more`);

  /* Every other column that can hold an image path — anything still pointing
     at /pets/ would break the moment the folder goes. */
  const others = [
    ...(await prisma.user.findMany({ select: { image: true } })).map((r) => ["User.image", r.image] as const),
    ...(await prisma.event.findMany({ select: { coverImage: true } })).map((r) => ["Event.coverImage", r.coverImage] as const),
    ...(await prisma.productCategory.findMany({ select: { image: true } })).map((r) => ["ProductCategory.image", r.image] as const),
    ...(await prisma.blogPost.findMany({ select: { coverImage: true } })).map((r) => ["BlogPost.coverImage", r.coverImage] as const),
  ];
  const stray = others.filter(([, v]) => v?.includes("/pets/"));
  console.log(`\nother image columns: ${others.length} scanned, ${stray.length} referencing /pets/`);
  stray.slice(0, 20).forEach(([l, v]) => console.log(`   ${l}  ${v}`));

  if (OUT) {
    writeFileSync(OUT, hosted.map((r) => `${r.type}\t${r.pet?.slug ?? "-"}\t${r.url}`).join("\n") + "\n");
    writeFileSync(OUT + ".local", local.map((r) => `${r.type}\t${r.pet?.slug ?? "-"}\t${r.url}`).join("\n") + "\n");
    console.log(`\nwrote ${hosted.length} hosted URLs → ${OUT}`);
    console.log(`wrote ${local.length} local URLs  → ${OUT}.local`);
  }
  console.log(`\nDB CLEAN: ${local.length === 0 && stray.length === 0}`);
}

main().catch((e) => { console.error(e); process.exit(1); }).finally(() => prisma.$disconnect());
