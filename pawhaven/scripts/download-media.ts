/**
 * Downloads every seed photo and video into /public so the site serves its own
 * media instead of hotlinking Pexels.
 *
 *   npm run media:download          # fetch everything, skip files already there
 *   npm run media:download -- --force
 *
 * Files land in:
 *   public/pets/<breed-slug>/photos/<pexels-id>.jpg
 *   public/pets/<breed-slug>/videos/<pexels-id>.mp4
 *
 * After it finishes it prints the URL→path mapping. Apply that mapping to
 * prisma/data/puppies.ts and re-run `npm run db:seed` to point the database at
 * the local copies.
 *
 * Why bother: hotlinked media is slow, can disappear without warning, and the
 * 4K source videos are far larger than a hover preview needs. Once these are
 * local you can also transcode them down — see the note at the end of the run.
 */

import { mkdir, writeFile, access } from "node:fs/promises";
import path from "node:path";
import { BREED_PROGRAMS } from "../prisma/data/puppies";

const FORCE = process.argv.includes("--force");
const PUBLIC_DIR = path.join(process.cwd(), "public", "pets");

/** Pexels puts the asset id in the path; use it as a stable filename. */
function filenameFor(url: string, ext: string) {
  const match = url.match(/\/(?:photos|video-files)\/(\d+)\//);
  const id = match?.[1] ?? String(Math.abs(hash(url)));
  return `${id}${ext}`;
}

function hash(value: string) {
  let h = 0;
  for (let i = 0; i < value.length; i++) {
    h = (Math.imul(31, h) + value.charCodeAt(i)) | 0;
  }
  return h;
}

async function exists(file: string) {
  try {
    await access(file);
    return true;
  } catch {
    return false;
  }
}

async function download(url: string, dest: string) {
  if (!FORCE && (await exists(dest))) return "skipped" as const;

  const res = await fetch(url, { signal: AbortSignal.timeout(120_000) });
  if (!res.ok) throw new Error(`${res.status} ${res.statusText}`);

  const bytes = Buffer.from(await res.arrayBuffer());
  await writeFile(dest, bytes);
  return bytes.length;
}

async function main() {
  const mapping: { from: string; to: string }[] = [];
  let downloaded = 0;
  let skipped = 0;
  let failed = 0;
  let totalBytes = 0;

  for (const program of BREED_PROGRAMS) {
    const photoDir = path.join(PUBLIC_DIR, program.slug, "photos");
    const videoDir = path.join(PUBLIC_DIR, program.slug, "videos");
    await mkdir(photoDir, { recursive: true });
    await mkdir(videoDir, { recursive: true });

    const jobs: { url: string; dir: string; ext: string }[] = [
      ...program.photos.map((url) => ({ url, dir: photoDir, ext: ".jpg" })),
      ...program.videos.map((url) => ({ url, dir: videoDir, ext: ".mp4" })),
    ];

    for (const job of jobs) {
      const name = filenameFor(job.url, job.ext);
      const dest = path.join(job.dir, name);
      const publicPath = `/pets/${program.slug}/${job.ext === ".mp4" ? "videos" : "photos"}/${name}`;

      try {
        const result = await download(job.url, dest);
        if (result === "skipped") {
          skipped++;
        } else {
          downloaded++;
          totalBytes += result;
          console.log(`  ✓ ${publicPath}  (${(result / 1024 / 1024).toFixed(1)} MB)`);
        }
        mapping.push({ from: job.url, to: publicPath });
      } catch (err) {
        failed++;
        console.error(
          `  ✗ ${job.url}\n    ${err instanceof Error ? err.message : err}`,
        );
      }
    }
  }

  console.log(
    `\nDownloaded ${downloaded}, skipped ${skipped}, failed ${failed} — ${(totalBytes / 1024 / 1024).toFixed(1)} MB total.`,
  );

  const manifestPath = path.join(PUBLIC_DIR, "manifest.json");
  await writeFile(manifestPath, JSON.stringify(mapping, null, 2));
  console.log(`URL → path mapping written to ${manifestPath}`);

  console.log(
    [
      "",
      "Next steps:",
      "  1. Replace the Pexels URLs in prisma/data/puppies.ts with the local",
      "     paths from manifest.json (or with your own photography).",
      "  2. The source videos are up to 4K. Before shipping, transcode them —",
      "     a hover preview needs no more than 720p:",
      "",
      "     for f in public/pets/*/videos/*.mp4; do \\",
      '       ffmpeg -i "$f" -vf scale=-2:720 -c:v libx264 -crf 28 \\',
      '         -an -movflags +faststart "${f%.mp4}-720.mp4"; done',
      "",
      "  3. npm run db:seed",
    ].join("\n"),
  );
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
