/**
 * Scrapes every image and video from a page into a folder.
 *
 *   npm run media:scrape -- <url> <folder-name> [options]
 *
 * Examples:
 *   npm run media:scrape -- "https://www.honestpet.com/pet-listing/?id=6a61…" keegan
 *   npm run media:scrape -- "https://example.com/pet/42" bella --out ./public/pets
 *   npm run media:scrape -- "https://example.com/pet/42" bella --flat --dry
 *
 * Output (default):
 *   ~/Desktop/<folder-name>/images/…
 *   ~/Desktop/<folder-name>/videos/…
 *
 * Options:
 *   --out <dir>     Parent directory for the folder (default: ~/Desktop)
 *   --flat          One folder instead of images/ + videos/
 *   --keep-chrome   Keep logos, icons, sprites and other site furniture
 *   --min <kb>      Discard files smaller than this (default: 5)
 *   --dry           List what would be downloaded, write nothing
 *   --no-browser    Static HTML parsing only (faster, misses protected assets)
 *   --timeout <ms>  Page load budget (default: 60000)
 *
 * How it gets past 403s
 * ---------------------
 * Many listing sites put their media behind a CDN that rejects anonymous
 * requests — scraping the URLs out of the HTML and fetching them yields 403.
 * So by default this drives a real browser and keeps the bytes of every image
 * and video response the page itself loads. Whatever renders, we save.
 *
 * Videos are fetched separately rather than taken from the response stream,
 * because media elements arrive as partial (206) range requests. Their real
 * object key often carries a suffix after the extension
 * (…/M5067.MP4.731af69c-…), which a naive `\.mp4` match truncates into a 403.
 */

import { mkdir, writeFile, readdir, rmdir } from "node:fs/promises";
import { existsSync } from "node:fs";
import { createHash } from "node:crypto";
import path from "node:path";
import os from "node:os";

const UA =
  "Mozilla/5.0 (X11; Linux x86_64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/126.0 Safari/537.36";

const IMAGE_EXT = /\.(jpe?g|png|webp|avif|gif|bmp)(\?|$|\.)/i;
const VIDEO_EXT = /\.(mp4|webm|mov|m4v|ogv)(\?|$|\.)/i;

/** Site furniture, plus analytics pixels that arrive as image responses. */
const CHROME =
  /(logo|favicon|sprite|placeholder|icon[-_.]|apple-touch|avatar|badge|banner-ad|safari-pinned|loading|spinner|thumbnail_\d|ga-audiences|googleadservices|clarity\.ms|\/c\.gif|doubleclick)/i;

type Args = {
  url: string;
  folder: string;
  out: string;
  flat: boolean;
  keepChrome: boolean;
  minKb: number;
  dry: boolean;
  browser: boolean;
  timeout: number;
};

function parseArgs(): Args {
  const argv = process.argv.slice(2);
  const positional = argv.filter((a) => !a.startsWith("--"));
  const flag = (n: string) => argv.includes(`--${n}`);
  const val = (n: string, d: string) => {
    const i = argv.indexOf(`--${n}`);
    return i >= 0 && argv[i + 1] ? argv[i + 1] : d;
  };

  const [url, folder] = positional;
  if (!url || !folder) {
    console.error(
      "usage: npm run media:scrape -- <url> <folder-name> [--out dir] [--flat] [--keep-chrome] [--min kb] [--dry] [--no-browser]",
    );
    process.exit(1);
  }
  return {
    url,
    folder,
    out: val("out", path.join(os.homedir(), "Desktop")),
    flat: flag("flat"),
    keepChrome: flag("keep-chrome"),
    minKb: Number(val("min", "5")),
    dry: flag("dry"),
    browser: !flag("no-browser"),
    timeout: Number(val("timeout", "60000")),
  };
}

/* ------------------------------------------------------------------ utils */

type Asset = { url: string; kind: "image" | "video"; buf?: Buffer };

const abs = (src: string, base: string) => {
  try {
    return new URL(src, base).href;
  } catch {
    return null;
  }
};

/** `a.jpg 640w, b.jpg 2048w` → the highest-resolution candidate. */
function largestFromSrcset(srcset: string, base: string) {
  let best: { url: string; weight: number } | null = null;
  for (const part of srcset.split(",")) {
    const [raw, desc = ""] = part.trim().split(/\s+/);
    if (!raw) continue;
    const url = abs(raw, base);
    if (!url) continue;
    const weight = Number(desc.replace(/[wx]$/i, "")) || 1;
    if (!best || weight > best.weight) best = { url, weight };
  }
  return best?.url ?? null;
}

/** Unwraps Next.js image-proxy URLs back to the original asset. */
function unwrapNextImage(url: string) {
  const m = url.match(/\/_next\/image\/?\?url=([^&]+)/);
  if (!m) return url;
  try {
    return decodeURIComponent(m[1]);
  } catch {
    return url;
  }
}

function extractFromHtml(html: string, pageUrl: string) {
  const found = new Set<string>();
  const push = (raw?: string | null) => {
    if (!raw) return;
    const url = abs(raw.trim().replace(/&amp;/g, "&"), pageUrl);
    if (url && /^https?:/.test(url)) found.add(url);
  };

  for (const m of html.matchAll(/srcset=["']([^"']+)["']/gi)) {
    push(largestFromSrcset(m[1], pageUrl));
  }
  for (const m of html.matchAll(
    /(?:src|href|poster|data-src|data-video|content)=["']([^"']+)["']/gi,
  )) {
    if (IMAGE_EXT.test(m[1]) || VIDEO_EXT.test(m[1])) push(m[1]);
  }
  for (const m of html.matchAll(/url\((["']?)([^)"']+)\1\)/gi)) {
    if (IMAGE_EXT.test(m[2]) || VIDEO_EXT.test(m[2])) push(m[2]);
  }
  /* Absolute URLs inside embedded JSON. The trailing [^"'\s,]* keeps any suffix
     that follows the extension — S3 keys like `.MP4.<uuid>` need it. */
  for (const m of html.matchAll(
    /https?:\\?\/\\?\/[^"'\\\s),]+\.(?:jpe?g|png|webp|avif|gif|mp4|webm|mov|m4v)[^"'\\\s),]*/gi,
  )) {
    push(m[0].replace(/\\/g, ""));
  }
  return [...found];
}

/* ------------------------------------------------------- browser harvest */

async function harvestWithBrowser(args: Args): Promise<Asset[]> {
  const { chromium } = await import("playwright-core");

  const base = path.join(os.homedir(), ".cache", "ms-playwright");
  let exe = process.env.PLAYWRIGHT_CHROMIUM_PATH;
  if (!exe && existsSync(base)) {
    for (const dir of await readdir(base)) {
      const candidate = path.join(base, dir, "chrome-linux64", "chrome");
      if (dir.startsWith("chromium-") && existsSync(candidate)) exe = candidate;
    }
  }

  const browser = await chromium.launch({
    executablePath: exe,
    args: ["--no-sandbox", "--autoplay-policy=no-user-gesture-required"],
  });
  const page = await browser.newPage({ viewport: { width: 1440, height: 1000 }, userAgent: UA });

  const images = new Map<string, Buffer>();
  page.on("response", async (res) => {
    const ct = res.headers()["content-type"] ?? "";
    if (!ct.startsWith("image/") || ct.includes("svg")) return;
    if (res.status() >= 400) return;
    try {
      const buf = await res.body();
      /* Key on the underlying asset so a proxied and direct copy collapse. */
      images.set(unwrapNextImage(res.url()), buf);
    } catch {
      /* body already discarded */
    }
  });

  await page.goto(args.url, { waitUntil: "networkidle", timeout: args.timeout });
  await page.waitForTimeout(2500);
  /* Scroll to pull in lazy media, then nudge any video to load. */
  await page.evaluate(() => window.scrollTo(0, document.body.scrollHeight));
  await page.waitForTimeout(2500);
  await page.evaluate(() =>
    document.querySelectorAll("video").forEach((v) => {
      v.muted = true;
      void v.play().catch(() => {});
    }),
  );
  await page.waitForTimeout(2500);

  /* Video sources are collected as URLs and fetched whole afterwards — the
     browser only ever streams ranges of them. */
  const videoUrls: string[] = await page.evaluate(() => {
    const out: string[] = [];
    document.querySelectorAll("video").forEach((v) => {
      if (v.currentSrc) out.push(v.currentSrc);
      else if (v.src) out.push(v.src);
      v.querySelectorAll("source").forEach((s) => s.src && out.push(s.src));
    });
    return out;
  });

  const html = await page.content();
  await browser.close();

  /* Originals referenced in the DOM. These are full resolution, whereas the
     bytes the browser received are resized for display — so they are preferred
     and the captured buffers act only as a fallback for protected assets. */
  const fromHtml = extractFromHtml(html, args.url).map(unwrapNextImage);

  const urls = new Set<string>([...fromHtml, ...images.keys(), ...videoUrls]);
  const assets: Asset[] = [];
  for (const url of urls) {
    const kind = VIDEO_EXT.test(url) ? ("video" as const) : ("image" as const);
    if (kind === "image" && !IMAGE_EXT.test(url) && !images.has(url)) continue;
    assets.push({ url, kind, buf: images.get(url) });
  }
  return assets;
}

async function harvestStatic(args: Args): Promise<Asset[]> {
  const res = await fetch(args.url, { headers: { "User-Agent": UA } });
  if (!res.ok) throw new Error(`could not load the page — HTTP ${res.status}`);
  const html = await res.text();
  return extractFromHtml(html, args.url).map((url) => ({
    url,
    kind: VIDEO_EXT.test(url) ? ("video" as const) : ("image" as const),
  }));
}

/* -------------------------------------------------------------- download */

async function download(url: string, referer: string) {
  const attempts: RequestInit[] = [
    { headers: { "User-Agent": UA, Referer: referer, Accept: "*/*" } },
    { headers: { "User-Agent": UA, Accept: "*/*" } },
  ];
  let status = 0;
  for (const init of attempts) {
    try {
      const res = await fetch(url, init);
      if (res.ok) return { ok: true as const, buf: Buffer.from(await res.arrayBuffer()) };
      status = res.status;
    } catch {
      status = -1;
    }
  }
  return { ok: false as const, status };
}

const extOf = (url: string) => {
  const clean = url.split("?")[0];
  const m = clean.match(/\.(jpe?g|png|webp|avif|gif|mp4|webm|mov|m4v)(?=$|\.)/i);
  return (m?.[1] ?? "bin").toLowerCase();
};

/* ------------------------------------------------------------------ main */

async function main() {
  const args = parseArgs();
  const root = path.join(args.out, args.folder);
  const imagesDir = args.flat ? root : path.join(root, "images");
  const videosDir = args.flat ? root : path.join(root, "videos");

  console.log(`\nsource : ${args.url}`);
  console.log(`target : ${root}`);
  console.log(`mode   : ${args.browser ? "browser capture" : "static HTML"}\n`);

  let assets = args.browser ? await harvestWithBrowser(args) : await harvestStatic(args);

  const before = assets.length;
  if (!args.keepChrome) assets = assets.filter((a) => !CHROME.test(a.url));

  const images = assets.filter((a) => a.kind === "image");
  const videos = assets.filter((a) => a.kind === "video");
  console.log(
    `found  : ${images.length} images, ${videos.length} videos` +
      (args.keepChrome ? "" : `  (${before - assets.length} filtered as site chrome)`),
  );

  if (args.dry) {
    [...images, ...videos].forEach((a) => console.log(`  ${a.kind.padEnd(5)} ${a.url}`));
    return;
  }

  await mkdir(imagesDir, { recursive: true });
  if (videos.length) await mkdir(videosDir, { recursive: true });

  const seen = new Map<string, string>();
  const failures: string[] = [];
  let saved = 0;
  let n = 0;

  for (const asset of [...images, ...videos]) {
    n++;
    /* Try the origin first — that is the full-resolution asset. Only fall back
       to what the browser received when the origin refuses us (signed CDN). */
    let buf: Buffer | undefined;
    const direct = await download(asset.url, args.url);
    if (direct.ok) {
      buf = direct.buf;
    } else if (asset.buf) {
      buf = asset.buf;
      console.log(`  note  origin ${direct.status} — using browser copy for ${path.basename(asset.url).slice(0, 40)}`);
    } else {
      failures.push(`HTTP ${direct.status}  ${asset.url.slice(0, 92)}`);
      continue;
    }

    if (buf.length < args.minKb * 1024) {
      failures.push(`too small (${buf.length}B)  ${asset.url.slice(0, 80)}`);
      continue;
    }

    const hash = createHash("md5").update(buf).digest("hex");
    const dup = seen.get(hash);
    if (dup) {
      console.log(`  skip  duplicate of ${dup}`);
      continue;
    }

    const file = `${args.folder}-${String(n).padStart(2, "0")}.${extOf(asset.url)}`;
    await writeFile(path.join(asset.kind === "video" ? videosDir : imagesDir, file), buf);
    seen.set(hash, file);
    saved++;
    console.log(
      `  save  ${file.padEnd(24)} ${String(Math.round(buf.length / 1024)).padStart(7)}K  ${asset.kind}`,
    );
  }

  for (const dir of [videosDir, imagesDir]) {
    if (dir !== root && existsSync(dir) && (await readdir(dir)).length === 0) {
      await rmdir(dir).catch(() => {});
    }
  }

  console.log(`\nsaved  : ${saved} files in ${root}`);
  if (failures.length) {
    console.log(`failed : ${failures.length}`);
    failures.slice(0, 10).forEach((f) => console.log("   " + f));
    if (failures.length > 10) console.log(`   …and ${failures.length - 10} more`);
  }
}

main().catch((e) => {
  console.error(String(e?.message ?? e));
  process.exit(1);
});
