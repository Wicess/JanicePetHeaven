/**
 * Adds puppies from a JSON file: photos are deduplicated, converted to WebP,
 * uploaded to the R2 bucket the same way existing listings are stored, and the
 * Pet + PetMedia rows created. A pet whose slug already exists is skipped,
 * so re-running a file never duplicates anything.
 *
 *   npx tsx --env-file=.env scripts/add-pets.ts pets.json [--dry]
 *
 * pets.json: [{ name, breed, sex: "MALE"|"FEMALE"|"UNKNOWN", ageWeeks,
 *               priceUsd, color, bio, photos: ["/abs/path.jpg", ...] }]
 */
import { readFile } from "node:fs/promises";
import { createHash } from "node:crypto";
import { PrismaClient, type Sex } from "@prisma/client";
import { S3Client, PutObjectCommand } from "@aws-sdk/client-s3";
import sharp from "sharp";

type Input = {
  name: string;
  breed: string;
  sex: Sex;
  ageWeeks: number;
  priceUsd: number;
  color: string;
  bio: string;
  photos: string[];
};

const DRY = process.argv.includes("--dry");
const slugify = (s: string) => s.toLowerCase().trim().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");

const s3 = new S3Client({
  region: "auto",
  endpoint: process.env.R2_ENDPOINT,
  credentials: { accessKeyId: process.env.R2_ACCESS_KEY_ID ?? "", secretAccessKey: process.env.R2_SECRET_ACCESS_KEY ?? "" },
});
const PUBLIC = (process.env.R2_PUBLIC_URL ?? "").replace(/\/$/, "");

async function main() {
  const file = process.argv.find((a) => a.endsWith(".json"));
  if (!file) throw new Error("Pass a pets.json file");
  if (!PUBLIC || !process.env.R2_BUCKET) throw new Error("R2 is not configured in .env");
  const pets: Input[] = JSON.parse(await readFile(file, "utf8"));
  const db = new PrismaClient();
  try {
    const programs = new Map((await db.breedProgram.findMany()).map((b) => [b.breed, b]));
    for (const p of pets) {
      const breedSlug = slugify(p.breed);
      let slug = slugify(p.name);
      const taken = await db.pet.findUnique({ where: { slug }, select: { breedPrimary: true } });
      if (taken?.breedPrimary === p.breed) {
        console.log(`skip ${p.name}: already listed`);
        continue;
      }
      if (taken) slug = `${slug}-${breedSlug}`;
      if (await db.pet.findUnique({ where: { slug } })) {
        console.log(`skip ${p.name}: ${slug} already listed`);
        continue;
      }

      // Same photo sent twice → keep the first.
      const seen = new Set<string>();
      const buffers: Buffer[] = [];
      for (const path of p.photos) {
        const buf = await readFile(path);
        const h = createHash("md5").update(buf).digest("hex");
        if (seen.has(h)) continue;
        seen.add(h);
        buffers.push(buf);
      }

      const urls: string[] = [];
      for (const [i, buf] of buffers.entries()) {
        const webp = await sharp(buf).rotate().resize({ width: 1600, height: 1600, fit: "inside", withoutEnlargement: true }).webp({ quality: 86 }).toBuffer();
        const key = `pawhaven/pets/${breedSlug}/${slug}/photos/${slug}-${String(i + 1).padStart(2, "0")}.webp`;
        if (!DRY) {
          await s3.send(new PutObjectCommand({
            Bucket: process.env.R2_BUCKET, Key: key, Body: webp, ContentType: "image/webp",
            CacheControl: "public, max-age=31536000, immutable",
          }));
        }
        urls.push(`${PUBLIC}/${key}`);
      }

      const ageMonths = Math.max(1, Math.round(p.ageWeeks / 4.345));
      console.log(`${DRY ? "would add" : "adding"} ${p.name} (${slug}) · ${p.color} · ${p.sex} · ${ageMonths} mo · $${p.priceUsd} · ${urls.length} photos (${p.photos.length - urls.length} duplicates dropped)`);
      if (DRY) continue;

      const program = programs.get(p.breed);
      await db.pet.create({
        data: {
          // "Lives well with" comes from the breed until set per puppy.
          ...(program
            ? { energyLevel: program.energyLevel, goodWithKids: program.goodWithKids, goodWithDogs: program.goodWithDogs, goodWithCats: program.goodWithCats }
            : {}),
          slug,
          name: p.name,
          species: "DOG",
          breedPrimary: p.breed,
          sex: p.sex,
          ageMonths,
          size: "SMALL",
          color: p.color,
          bio: p.bio,
          status: "AVAILABLE",
          intakeSource: "BORN_IN_CARE",
          adoptionFeeCents: Math.round(p.priceUsd * 100),
          media: {
            create: urls.map((url, i) => ({ url, type: "PHOTO" as const, sortOrder: i, isPrimary: i === 0, altText: `${p.name}, ${p.breed} puppy` })),
          },
        },
      });
    }
  } finally {
    await db.$disconnect();
  }
}
main().catch((e) => {
  console.error(e);
  process.exit(1);
});
