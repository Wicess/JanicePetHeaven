/**
 * npm run blog:seed      — load content/blog/*.md into the database as DRAFTs
 *                          (existing posts keep their status; text is updated)
 * npm run blog:publish   — same, and publish every post in content/blog
 *
 * Each file: a front-matter block (title, excerpt, category, tags), then the
 * Markdown body, which may use the [[puppies …]] and [[image …]] directives
 * (components/marketing/blog-body.tsx). The file name is the slug.
 *
 * Posts carry no personal author: the site credits them to the business as
 * an Organization, which is the honest byline until a named author exists.
 */
import { readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { PrismaClient } from "@prisma/client";

const DIR = join(process.cwd(), "content/blog");
const publish = process.argv.includes("--publish");

const CATEGORIES: Record<string, { name: string; description: string }> = {
  "choosing-a-breed": {
    name: "Choosing a breed",
    description: "French Bulldog, Cavapoo or Poodle, which size, which sex: honest comparisons from the people who raise all three.",
  },
  "buying-a-puppy": {
    name: "Buying a puppy",
    description: "How buying a puppy safely works: video calls, deposits, paperwork, delivery and avoiding scams.",
  },
  "puppy-care": {
    name: "Puppy care",
    description: "The first week, the first summer and everything after, for small-breed puppies.",
  },
};

type Post = { slug: string; title: string; excerpt: string; category: string; tags: string[]; body: string };

function parse(file: string): Post {
  const raw = readFileSync(join(DIR, file), "utf8");
  const m = raw.match(/^---\n([\s\S]*?)\n---\n([\s\S]*)$/);
  if (!m) throw new Error(`${file}: missing front matter`);
  const meta = Object.fromEntries(
    m[1].split("\n").map((l) => {
      const i = l.indexOf(":");
      return [l.slice(0, i).trim(), l.slice(i + 1).trim()];
    }),
  );
  for (const k of ["title", "excerpt", "category"]) if (!meta[k]) throw new Error(`${file}: missing ${k}`);
  if (!CATEGORIES[meta.category]) throw new Error(`${file}: unknown category ${meta.category}`);
  return {
    slug: file.replace(/\.md$/, ""),
    title: meta.title,
    excerpt: meta.excerpt,
    category: meta.category,
    tags: (meta.tags ?? "").split(",").map((t: string) => t.trim()).filter(Boolean),
    body: m[2].trim() + "\n",
  };
}

const db = new PrismaClient();
(async () => {
  const cats: Record<string, string> = {};
  for (const [slug, c] of Object.entries(CATEGORIES)) {
    const row = await db.blogCategory.upsert({ where: { slug }, update: c, create: { slug, ...c } });
    cats[slug] = row.id;
  }

  const posts = readdirSync(DIR).filter((f) => f.endsWith(".md")).sort().map(parse);
  const now = Date.now();
  for (const [i, p] of posts.entries()) {
    const words = p.body.replace(/\[\[[^\]]*\]\]/g, "").split(/\s+/).length;
    const data = {
      title: p.title,
      excerpt: p.excerpt,
      contentMdx: p.body,
      categoryId: cats[p.category],
      tags: p.tags,
      readingTimeMin: Math.max(1, Math.round(words / 230)),
    };
    const existing = await db.blogPost.findUnique({ where: { slug: p.slug }, select: { status: true, publishedAt: true } });
    const status = publish ? "PUBLISHED" : (existing?.status ?? "DRAFT");
    // A post keeps its first publication date; new ones are a minute apart
    // so the index has a stable order. No backdating.
    const publishedAt = status === "PUBLISHED" ? (existing?.publishedAt ?? new Date(now - i * 60_000)) : null;
    await db.blogPost.upsert({
      where: { slug: p.slug },
      update: { ...data, status, publishedAt },
      create: { slug: p.slug, ...data, status, publishedAt },
    });
    console.log(`${status.padEnd(9)} ${p.slug}  (${words} words, ${data.readingTimeMin} min)`);
  }
  await db.$disconnect();
})().catch((e) => {
  console.error(e);
  process.exit(1);
});
