/**
 * Moves every Cloudinary-hosted image and video onto Cloudflare R2, then
 * repoints the database at the R2 copies.
 *
 *   npm run media:r2 -- --dry      # inventory only: what would move, nothing written
 *   npm run media:r2 -- --copy     # copy files to R2 (DB untouched)
 *   npm run media:r2               # copy, verify, then rewrite the DB URLs
 *
 * Safe to re-run: objects already in the bucket with the right size are
 * skipped, and rows already pointing at R2 no longer match the scan.
 *
 * Nothing is deleted from Cloudinary. Before the DB is touched, the full
 * old → new URL map is written to media-r2-map.json so the change can be
 * reversed with a plain find-and-replace.
 *
 * Why scan information_schema instead of a fixed column list: URLs live in
 * PetMedia, Product.images[], cover images, markdown bodies… a hard-coded list
 * silently misses the next column someone adds.
 */

import { PrismaClient } from "@prisma/client";
import { S3Client, HeadObjectCommand, PutObjectCommand } from "@aws-sdk/client-s3";
import { writeFileSync } from "node:fs";
import net from "node:net";

/* Node gives each resolved address 250 ms to connect before trying the next;
   on slow links every attempt times out and fetch fails while curl works. */
net.setDefaultAutoSelectFamilyAttemptTimeout(2000);

const prisma = new PrismaClient();

const DRY = process.argv.includes("--dry");
const COPY_ONLY = process.argv.includes("--copy");
const CONCURRENCY = 6;

const { R2_ENDPOINT, R2_ACCESS_KEY_ID, R2_SECRET_ACCESS_KEY, R2_BUCKET, R2_PUBLIC_URL } = process.env;

const s3 = new S3Client({
  region: "auto",
  endpoint: R2_ENDPOINT,
  credentials: { accessKeyId: R2_ACCESS_KEY_ID ?? "", secretAccessKey: R2_SECRET_ACCESS_KEY ?? "" },
});

/* `https://res.cloudinary.com/<cloud>/<image|video|raw>/upload/[v123/]<key>` */
const CLD_URL = /https:\/\/res\.cloudinary\.com\/[^/\s"')]+\/(?:image|video|raw)\/upload\/[^\s"')<>]+/g;
const CLD_PREFIX =
  "https://res\\.cloudinary\\.com/[^/]+/(image|video|raw)/upload/(v[0-9]+/)?";

const mb = (n: number) => (n / 1024 / 1024).toFixed(1);

/** Object key = the path after `/upload/` and the version marker. */
function keyFor(url: string): string {
  const after = url.split("/upload/")[1];
  return after.replace(/^v\d+\//, "");
}

type Col = { table: string; column: string; isArray: boolean };

async function textColumns(): Promise<Col[]> {
  const rows = await prisma.$queryRawUnsafe<{ table_name: string; column_name: string; data_type: string }[]>(`
    SELECT c.table_name, c.column_name, c.data_type
    FROM information_schema.columns c
    JOIN information_schema.tables t
      ON t.table_schema = c.table_schema AND t.table_name = c.table_name
    WHERE c.table_schema = 'public' AND t.table_type = 'BASE TABLE'
      AND (c.data_type IN ('text', 'character varying')
           OR (c.data_type = 'ARRAY' AND c.udt_name IN ('_text', '_varchar')))
  `);
  return rows.map((r) => ({ table: r.table_name, column: r.column_name, isArray: r.data_type === "ARRAY" }));
}

/** Every column that holds at least one Cloudinary URL, with the URLs found. */
async function scan() {
  const hits: { col: Col; rows: number; urls: Set<string> }[] = [];
  for (const col of await textColumns()) {
    const expr = col.isArray ? `array_to_string("${col.column}", ' ')` : `"${col.column}"`;
    const vals = await prisma.$queryRawUnsafe<{ v: string }[]>(
      `SELECT ${expr} AS v FROM "${col.table}" WHERE ${expr} LIKE '%res.cloudinary.com%'`,
    );
    if (!vals.length) continue;
    const urls = new Set<string>();
    for (const { v } of vals) for (const m of v.match(CLD_URL) ?? []) urls.add(m);
    hits.push({ col, rows: vals.length, urls });
  }
  return hits;
}

async function inBucket(key: string): Promise<number | null> {
  try {
    const head = await s3.send(new HeadObjectCommand({ Bucket: R2_BUCKET, Key: key }));
    return head.ContentLength ?? null;
  } catch {
    return null;
  }
}

async function download(url: string, attempts = 3) {
  for (let i = 1; ; i++) {
    try {
      const res = await fetch(url);
      if (!res.ok) throw new Error(`Cloudinary ${res.status}`);
      return { body: Buffer.from(await res.arrayBuffer()), type: res.headers.get("content-type") };
    } catch (e) {
      if (i >= attempts) throw e;
      await new Promise((r) => setTimeout(r, 1000 * i));
    }
  }
}

async function copy(url: string, key: string): Promise<{ bytes: number; skipped: boolean }> {
  /* Cheap resume check: a HEAD on each side instead of re-downloading. */
  const existing = await inBucket(key);
  if (existing !== null) {
    const head = await fetch(url, { method: "HEAD" }).catch(() => null);
    const size = Number(head?.headers.get("content-length"));
    if (head?.ok && size === existing) return { bytes: existing, skipped: true };
  }

  const { body, type } = await download(url);

  if ((await inBucket(key)) === body.length) return { bytes: body.length, skipped: true };

  await s3.send(
    new PutObjectCommand({
      Bucket: R2_BUCKET,
      Key: key,
      Body: body,
      ContentType: type ?? undefined,
      /* Keys are content-addressed by Cloudinary's path and never rewritten,
         so browsers and the CDN can keep them for a year. */
      CacheControl: "public, max-age=31536000, immutable",
    }),
  );
  if ((await inBucket(key)) !== body.length) throw new Error("size mismatch after upload");
  return { bytes: body.length, skipped: false };
}

async function main() {
  if (!R2_ENDPOINT || !R2_ACCESS_KEY_ID || !R2_SECRET_ACCESS_KEY || !R2_BUCKET || !R2_PUBLIC_URL) {
    console.error("R2_* env vars are missing — add them to .env");
    process.exit(1);
  }
  const publicBase = R2_PUBLIC_URL.replace(/\/$/, "");

  const hits = await scan();
  const all = new Set<string>();
  hits.forEach((h) => h.urls.forEach((u) => all.add(u)));

  console.log("\ncolumns holding Cloudinary URLs:");
  hits.forEach((h) =>
    console.log(`  ${h.col.table}.${h.col.column}${h.col.isArray ? "[]" : ""}  rows=${h.rows}  urls=${h.urls.size}`),
  );

  /* Two different Cloudinary URLs must never land on the same key, and the
     DB rewrite assumes no transformation segments sit between /upload/ and
     the key. Refuse to continue if either assumption breaks. */
  const byKey = new Map<string, string>();
  const problems: string[] = [];
  for (const u of all) {
    const k = keyFor(u);
    if (/^[a-z]{1,3}_[^/]*\//.test(k)) problems.push(`transformation in URL: ${u}`);
    const prev = byKey.get(k);
    if (prev && prev !== u) problems.push(`key collision ${k}: ${prev} vs ${u}`);
    byKey.set(k, u);
  }
  const videos = [...all].filter((u) => u.includes("/video/upload/")).length;
  console.log(`\nunique files : ${all.size}  (${all.size - videos} images, ${videos} videos)`);
  if (problems.length) {
    problems.slice(0, 20).forEach((p) => console.log("  ! " + p));
    console.error(`\n${problems.length} problem(s) — aborting before anything is written.`);
    process.exit(1);
  }
  if (DRY) {
    console.log("\n--dry: nothing copied, DB untouched.");
    return;
  }

  /* 1. Copy. */
  const queue = [...byKey.entries()];
  let done = 0, skipped = 0, bytes = 0;
  const failures: string[] = [];
  await Promise.all(
    Array.from({ length: CONCURRENCY }, async () => {
      for (let item = queue.shift(); item; item = queue.shift()) {
        const [key, url] = item;
        try {
          const r = await copy(url, key);
          bytes += r.bytes;
          if (r.skipped) skipped++;
          done++;
          if (done % 25 === 0) console.log(`  … ${done}/${byKey.size}  (${mb(bytes)} MB)`);
        } catch (e) {
          failures.push(`${url}: ${String((e as Error)?.message ?? e).slice(0, 90)}`);
        }
      }
    }),
  );
  console.log(`\ncopied   : ${done - skipped} new, ${skipped} already there  (${mb(bytes)} MB total)`);
  if (failures.length) {
    console.log(`failed   : ${failures.length}`);
    failures.slice(0, 20).forEach((f) => console.log("   " + f));
    console.error("\nDB left untouched because some copies failed. Re-run to retry.");
    process.exit(1);
  }
  if (COPY_ONLY) {
    console.log("\n--copy: files are in R2, DB untouched.");
    return;
  }

  /* 2. Record the mapping, then rewrite. */
  const map = Object.fromEntries([...byKey].map(([k, u]) => [u, `${publicBase}/${k}`]));
  writeFileSync("media-r2-map.json", JSON.stringify(map, null, 2) + "\n");
  console.log(`\nwrote ${byKey.size} old → new URLs to media-r2-map.json`);

  const target = publicBase.replace(/\\/g, "\\\\") + "/";
  for (const { col } of hits) {
    const c = `"${col.column}"`;
    const sql = col.isArray
      ? `UPDATE "${col.table}" SET ${c} = ARRAY(
           SELECT regexp_replace(x, $1, $2, 'g') FROM unnest(${c}) WITH ORDINALITY AS t(x, n) ORDER BY n)
         WHERE array_to_string(${c}, ' ') LIKE '%res.cloudinary.com%'`
      : `UPDATE "${col.table}" SET ${c} = regexp_replace(${c}, $1, $2, 'g')
         WHERE ${c} LIKE '%res.cloudinary.com%'`;
    const n = await prisma.$executeRawUnsafe(sql, CLD_PREFIX, target);
    console.log(`  updated ${col.table}.${col.column}: ${n} rows`);
  }

  const left = await scan();
  const remaining = left.reduce((s, h) => s + h.rows, 0);
  console.log(`\nrows still referencing Cloudinary: ${remaining}`);
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(() => prisma.$disconnect());
