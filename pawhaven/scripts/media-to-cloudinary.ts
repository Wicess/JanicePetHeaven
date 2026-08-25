/**
 * Moves pet media off the local filesystem and onto Cloudinary, then repoints
 * every PetMedia row at the hosted URL.
 *
 *   npm run media:cloudinary                # upload + repoint (keeps local files)
 *   npm run media:cloudinary -- --purge     # …and delete the local copies after
 *   npm run media:cloudinary -- --dry       # report only
 *
 * Safe to re-run: rows already pointing at res.cloudinary.com are skipped, so
 * an interrupted run resumes where it stopped.
 *
 * Why: the scraped catalogue is close to a gigabyte. That is fine on disk but
 * not something you want in git or shipped in a deploy bundle, and Cloudinary
 * resizes on delivery so listing pages stop paying for full-resolution originals.
 */

import { PrismaClient } from "@prisma/client";
import { v2 as cloudinary } from "cloudinary";
import { stat, unlink } from "node:fs/promises";
import { existsSync } from "node:fs";
import path from "node:path";

const prisma = new PrismaClient();

const DRY = process.argv.includes("--dry");
const PURGE = process.argv.includes("--purge");

cloudinary.config({
  cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
  api_key: process.env.CLOUDINARY_API_KEY,
  api_secret: process.env.CLOUDINARY_API_SECRET,
  secure: true,
});

const PUBLIC = path.join(process.cwd(), "public");
const mb = (n: number) => (n / 1024 / 1024).toFixed(1);

/** `/pets/french-bulldog/coral/photos/coral-03.webp` → `pawhaven/pets/coral/coral-03` */
function publicIdFor(url: string) {
  const rel = url.replace(/^\//, "").replace(/\.[a-z0-9]+$/i, "");
  return `pawhaven/${rel}`;
}

async function upload(file: string, publicId: string, isVideo: boolean) {
  const res = await cloudinary.uploader.upload(file, {
    public_id: publicId,
    resource_type: isVideo ? "video" : "image",
    overwrite: true,
    /* Videos are the bulk of the weight; let Cloudinary pick an efficient
       codec and cap the rendition rather than storing 4K source files. */
    ...(isVideo
      ? { eager: [{ quality: "auto", format: "mp4", width: 1280, crop: "limit" }], eager_async: true }
      : {}),
  });
  return res.secure_url as string;
}

async function main() {
  if (!process.env.CLOUDINARY_CLOUD_NAME) {
    console.error("CLOUDINARY_* env vars are missing — add them to .env");
    process.exit(1);
  }

  const rows = await prisma.petMedia.findMany({
    select: { id: true, url: true, type: true },
    orderBy: { id: "asc" },
  });

  const pending = rows.filter((r) => !r.url.includes("res.cloudinary.com"));
  const already = rows.length - pending.length;

  let bytes = 0;
  let missing = 0;
  for (const r of pending) {
    const f = path.join(PUBLIC, r.url);
    if (!existsSync(f)) {
      missing++;
      continue;
    }
    bytes += (await stat(f)).size;
  }

  console.log(`\nmedia rows      : ${rows.length}`);
  console.log(`already hosted  : ${already}`);
  console.log(`to upload       : ${pending.length - missing}  (${mb(bytes)} MB)`);
  if (missing) console.log(`missing on disk : ${missing}`);
  if (DRY) {
    console.log("\n--dry: nothing uploaded.");
    return;
  }

  let done = 0;
  let freed = 0;
  const failures: string[] = [];

  for (const r of pending) {
    const file = path.join(PUBLIC, r.url);
    if (!existsSync(file)) {
      failures.push(`missing on disk: ${r.url}`);
      continue;
    }
    try {
      const size = (await stat(file)).size;
      const url = await upload(file, publicIdFor(r.url), r.type === "VIDEO");
      await prisma.petMedia.update({ where: { id: r.id }, data: { url } });

      if (PURGE) {
        await unlink(file).catch(() => {});
        freed += size;
      }
      done++;
      if (done % 25 === 0) console.log(`  … ${done}/${pending.length - missing}`);
    } catch (e) {
      failures.push(`${r.url}: ${String((e as Error)?.message ?? e).slice(0, 90)}`);
    }
  }

  console.log(`\nuploaded : ${done}`);
  if (PURGE) console.log(`freed    : ${mb(freed)} MB locally`);
  if (failures.length) {
    console.log(`failed   : ${failures.length}`);
    failures.slice(0, 10).forEach((f) => console.log("   " + f));
  }

  const left = await prisma.petMedia.count({
    where: { NOT: { url: { contains: "res.cloudinary.com" } } },
  });
  console.log(`remaining local rows: ${left}`);
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(() => prisma.$disconnect());
