/**
 * npm run blog:images
 *
 * After you save AI images into public/images/blog/<post-slug>/ as
 *   cover.(webp|jpg|jpeg|png)   — the 16:9 cover
 *   1.(webp|jpg|jpeg|png), 2.…  — the in-article images
 * this script:
 *   1. writes src/lib/blog-images.json, so [[image n="1"]] starts rendering;
 *   2. sets each post's coverImage in the database (only where it changed).
 * Then commit and push (the images and the JSON ship with the site).
 *
 * Read-only on the filesystem apart from the JSON; one small DB write per
 * post whose cover changed.
 */
import { readdirSync, existsSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { PrismaClient } from "@prisma/client";

const ROOT = join(process.cwd(), "public/images/blog");
const OUT = join(process.cwd(), "src/lib/blog-images.json");
const IMG = /^(cover|\d+)\.(webp|jpe?g|png)$/i;

const manifest: Record<string, Record<string, string>> = {};
if (existsSync(ROOT)) {
  for (const slug of readdirSync(ROOT, { withFileTypes: true }).filter((d) => d.isDirectory()).map((d) => d.name).sort()) {
    const files: Record<string, string> = {};
    for (const f of readdirSync(join(ROOT, slug)).sort()) {
      const m = f.match(IMG);
      if (!m) continue;
      const key = m[1].toLowerCase();
      // Prefer .webp when the same image exists in several formats.
      if (!files[key] || f.toLowerCase().endsWith(".webp")) files[key] = f;
    }
    if (Object.keys(files).length) manifest[slug] = files;
  }
}
writeFileSync(OUT, JSON.stringify(manifest, null, 2) + "\n");
console.log(`Wrote ${OUT}`);
for (const [slug, files] of Object.entries(manifest)) console.log(`  ${slug}: ${Object.keys(files).join(", ")}`);

const db = new PrismaClient();
(async () => {
  for (const [slug, files] of Object.entries(manifest)) {
    if (!files.cover) continue;
    const cover = `/images/blog/${slug}/${files.cover}`;
    const post = await db.blogPost.findUnique({ where: { slug }, select: { coverImage: true } });
    if (!post) console.log(`  ! no post with slug "${slug}" (folder name must match the post slug)`);
    else if (post.coverImage !== cover) {
      await db.blogPost.update({ where: { slug }, data: { coverImage: cover } });
      console.log(`  cover set: ${slug}`);
    }
  }
  await db.$disconnect();
})().catch((e) => {
  console.error(e);
  process.exit(1);
});
