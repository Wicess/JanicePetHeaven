/**
 * Seeds 20 real Cavapoo listings — 10 male, 10 female — from honestpet.com.
 *
 *   npm run seed:cavapoos                # scrape, download media, seed
 *   npm run seed:cavapoos -- --dry       # show what would be seeded
 *   npm run seed:cavapoos -- --add 20    # append, keep existing pets
 *   npm run seed:cavapoos -- --max-photos 10
 *
 * Unlike the earlier breeds this reads honestpet's own search API rather than
 * regex-ing card text. The API returns name, gender, price, date of birth,
 * colour, size, generation and a video URL per pet, so age and colour are exact
 * instead of inferred, and nothing depends on card markup staying stable.
 */

import { mkdir, writeFile, readdir } from "node:fs/promises";
import { existsSync } from "node:fs";
import { createHash } from "node:crypto";
import path from "node:path";
import os from "node:os";
import { PrismaClient, Sex, MediaType } from "@prisma/client";

const prisma = new PrismaClient();

const DRY = process.argv.includes("--dry");
const SKIP_MEDIA = process.argv.includes("--skip-media");

/** Listings carry 20-90 shots; a detail page shows a handful. Cap what we keep. */
const MAX_PHOTOS = (() => {
  const i = process.argv.indexOf("--max-photos");
  const n = i >= 0 ? Number(process.argv[i + 1]) : NaN;
  return Number.isFinite(n) && n > 0 ? n : 10;
})();

/** --add <n> appends n new pets instead of wiping and reseeding. */
const ADD_COUNT = (() => {
  const i = process.argv.indexOf("--add");
  if (i < 0) return 0;
  const n = Number(process.argv[i + 1]);
  return Number.isFinite(n) && n > 0 ? n : 0;
})();

const BREED_ID = "66684007190ab9af7a5a2ce9"; // Cavapoo
const API = (page: number) =>
  `https://api.honestpet.com/v1/pets/search/lean?breed=${BREED_ID}&type[]=Dog` +
  `&available=true&page=${page}&sort=&sortType=1&isRescue=false`;
const DETAIL = (id: string) => `https://www.honestpet.com/pet-listing/?id=${id}`;

/** How many of each sex a full (non-append) run seeds. */
const PER_SEX = 10;

const UA =
  "Mozilla/5.0 (X11; Linux x86_64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/126.0 Safari/537.36";

const PUBLIC_ROOT = path.join(process.cwd(), "public", "pets", "cavapoo");
const WEB_ROOT = "/pets/cavapoo";

const IMAGE_EXT = /\.(jpe?g|png|webp|avif)(\?|$|\.)/i;
const VIDEO_EXT = /\.(mp4|webm|mov|m4v)(\?|$|\.)/i;
const CHROME =
  /(logo|favicon|sprite|placeholder|icon[-_.]|apple-touch|avatar|badge|safari-pinned|loading|spinner|thumbnail_\d|ga-audiences|googleadservices|clarity\.ms|\/c\.gif|doubleclick|delivery-video|OFA-|DNA-Label|payment|breeds\/)/i;

type Card = {
  name: string;
  coat: string;          // "Toy" / "Mini" — the size label the site shows
  sex: "MALE" | "FEMALE";
  ageWeeks: number;
  priceUsd: number;
  url: string;
  color: string;         // real colour from the API, not invented
  generation: string;    // F1, F1B, …
  videoUrl: string | null;
};

const slugify = (s: string) =>
  s.toLowerCase().trim().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");

function chromiumPath() {
  const base = path.join(os.homedir(), ".cache", "ms-playwright");
  if (process.env.PLAYWRIGHT_CHROMIUM_PATH) return process.env.PLAYWRIGHT_CHROMIUM_PATH;
  if (!existsSync(base)) return undefined;
  let exe: string | undefined;
  for (const d of require("node:fs").readdirSync(base)) {
    const c = path.join(base, d, "chrome-linux64", "chrome");
    if (d.startsWith("chromium-") && existsSync(c)) exe = c;
  }
  return exe;
}

/* ------------------------------------------------------- copy generation */

const BIO_OPENERS = [
  (n: string) => `${n} is the kind of Cavapoo who greets the day like it owes them a favour.`,
  (n: string) => `There is a lot of personality packed into ${n}'s very small frame.`,
  (n: string) => `${n} has mastered the art of being exactly where the action is.`,
  (n: string) => `Ask anyone here and they'll tell you ${n} runs this place.`,
  (n: string) => `${n} arrives at every room like the guest of honour.`,
];

const BIO_MIDDLE = [
  "Mornings are for zoomies down the hallway; afternoons are strictly for sunbeams.",
  "Give them a squeaky toy and you'll have a devoted friend for roughly nine minutes, then it's nap time.",
  "They have opinions about mealtimes and they are not shy about sharing them.",
  "A lap — any lap — is considered public property, and they will claim it.",
  "They greet visitors with a full-body wiggle that starts at the ears and never quite stops.",
];

const BIO_CLOSER = [
  "Well socialised, crate-friendly and ready for a family who wants a clever little shadow.",
  "Vet-checked, up to date on shots and looking for someone with a warm sofa and a sense of humour.",
  "Gentle with children, easy with other dogs, and already halfway house-trained.",
  "Comes with a clean bill of health and an unreasonable amount of charm.",
  "Ready to travel, ready to settle in, and ready to be thoroughly spoiled.",
];

const TEMPERAMENT = [
  "Confident and affectionate. Settles quickly in new spaces and sleeps through the night.",
  "Playful without being frantic. Recovers fast from excitement and takes handling well.",
  "Sociable and curious — happiest with company, tolerates short stretches alone.",
  "Calm-natured and food motivated, which makes early training straightforward.",
  "Bold, chatty and endlessly friendly. Does best with a family who is home often.",
];

const COLORS = [
  "Orange sable",
  "Cream",
  "Black and tan",
  "Wolf sable",
  "Chocolate",
  "Blue merle",
  "Parti (white and orange)",
  "Deep red",
];

const pick = <T,>(arr: T[], i: number) => arr[i % arr.length];

function buildBio(c: Card, i: number) {
  return [pick(BIO_OPENERS, i)(c.name), pick(BIO_MIDDLE, i + 1), pick(BIO_CLOSER, i + 2)].join(" ");
}

/* ------------------------------------------------------------- scraping */

async function collectCards() {
  const headers = {
    "User-Agent": UA,
    Origin: "https://www.honestpet.com",
    Referer: "https://www.honestpet.com/",
    Accept: "application/json",
  };

  const byId = new Map<string, Card>();
  for (let page = 1; page <= 4; page++) {
    const res = await fetch(API(page), { headers });
    if (!res.ok) break;
    /* The endpoint returns { ok, pets: [...] } — not `data`. */
    const json = (await res.json()) as {
      ok?: boolean;
      total?: number;
      pets?: Record<string, unknown>[];
      data?: Record<string, unknown>[];
    };
    const items = json.pets ?? json.data ?? [];
    if (!items.length) break;

    for (const raw of items) {
      const id = String(raw.id ?? "");
      const name = String(raw.name ?? "").trim();
      const gender = String(raw.gender ?? "");
      if (!id || !name || !/^(male|female)$/i.test(gender)) continue;

      /* Exact age from date of birth beats the rounded "N weeks" on the card. */
      const dob = raw.dateOfBirth ? new Date(String(raw.dateOfBirth)) : null;
      const ageWeeks = dob
        ? Math.max(1, Math.round((Date.now() - dob.getTime()) / (7 * 24 * 3600 * 1000)))
        : 8;

      if (!byId.has(id)) {
        byId.set(id, {
          name,
          coat: String(raw.size ?? "Toy"),
          sex: gender.toUpperCase() as "MALE" | "FEMALE",
          ageWeeks,
          priceUsd: Number(raw.price ?? 0),
          url: DETAIL(id),
          color: String(raw.color ?? "").trim() || "Mixed",
          generation: String(raw.generation ?? "").trim(),
          videoUrl: raw.video ? String(raw.video) : null,
        });
      }
    }

    const all = [...byId.values()];
    if (
      ADD_COUNT === 0 &&
      all.filter((c) => c.sex === "MALE").length >= PER_SEX &&
      all.filter((c) => c.sex === "FEMALE").length >= PER_SEX
    ) {
      break;
    }
  }

  const all = [...byId.values()];

  if (ADD_COUNT > 0) {
    const existing = new Set(
      (
        await prisma.pet.findMany({
          where: { breedPrimary: "Cavapoo" },
          select: { slug: true },
        })
      ).map((p) => p.slug),
    );
    const fresh = all.filter(
      (c) => !existing.has(slugify(c.name)) && !existing.has(`${slugify(c.name)}-cavapoo`),
    );
    const m = fresh.filter((c) => c.sex === "MALE");
    const f = fresh.filter((c) => c.sex === "FEMALE");
    const chosen: Card[] = [];
    for (let i = 0; chosen.length < ADD_COUNT && (m.length || f.length); i++) {
      const next = i % 2 === 0 ? m.shift() ?? f.shift() : f.shift() ?? m.shift();
      if (next) chosen.push(next);
    }
    return { chosen, total: all.length, skipped: existing.size };
  }

  const males = all.filter((c) => c.sex === "MALE").slice(0, PER_SEX);
  const females = all.filter((c) => c.sex === "FEMALE").slice(0, PER_SEX);
  return { chosen: [...males, ...females], total: all.length, skipped: 0 };
}

/** Harvest a listing's media: originals where reachable, browser bytes otherwise. */
async function harvestMedia(url: string) {
  const { chromium } = await import("playwright-core");
  const browser = await chromium.launch({
    executablePath: chromiumPath(),
    args: ["--no-sandbox", "--autoplay-policy=no-user-gesture-required"],
  });
  const page = await browser.newPage({ viewport: { width: 1440, height: 1000 }, userAgent: UA });

  const captured = new Map<string, Buffer>();
  const unwrap = (u: string) => {
    const m = u.match(/\/_next\/image\/?\?url=([^&]+)/);
    try {
      return m ? decodeURIComponent(m[1]) : u;
    } catch {
      return u;
    }
  };

  page.on("response", async (res) => {
    const ct = res.headers()["content-type"] ?? "";
    if (!ct.startsWith("image/") || ct.includes("svg") || res.status() >= 400) return;
    try {
      captured.set(unwrap(res.url()), await res.body());
    } catch {
      /* body gone */
    }
  });

  await page.goto(url, { waitUntil: "networkidle", timeout: 60000 });
  await page.waitForTimeout(2200);
  await page.evaluate(() => window.scrollTo(0, document.body.scrollHeight));
  await page.waitForTimeout(2200);
  await page.evaluate(() =>
    document.querySelectorAll("video").forEach((v) => {
      v.muted = true;
      void v.play().catch(() => {});
    }),
  );
  await page.waitForTimeout(2000);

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

  const fromHtml = new Set<string>();
  for (const m of html.matchAll(
    /https?:\\?\/\\?\/[^"'\\\s),]+\.(?:jpe?g|png|webp|avif|mp4|webm|mov|m4v)[^"'\\\s),]*/gi,
  )) {
    fromHtml.add(unwrap(m[0].replace(/\\/g, "")));
  }

  const urls = new Set<string>([...fromHtml, ...captured.keys(), ...videoUrls]);
  return [...urls]
    .filter((u) => !CHROME.test(u))
    .map((u) => ({
      url: u,
      kind: VIDEO_EXT.test(u) ? ("video" as const) : ("image" as const),
      buf: captured.get(u),
    }))
    .filter((a) => a.kind === "video" || IMAGE_EXT.test(a.url) || a.buf);
}

async function fetchBuf(url: string, referer: string) {
  /* Typed explicitly: as a bare array literal the two elements unify into a
     union whose `Referer` is `string | undefined`, which HeadersInit's
     Record<string, string> rejects — and that failed the Vercel build. */
  const attempts: RequestInit[] = [
    { headers: { "User-Agent": UA, Referer: referer } },
    { headers: { "User-Agent": UA } },
  ];
  for (const init of attempts) {
    try {
      const res = await fetch(url, init);
      if (res.ok) return Buffer.from(await res.arrayBuffer());
    } catch {
      /* try next */
    }
  }
  return null;
}

const extOf = (u: string) =>
  (u.split("?")[0].match(/\.(jpe?g|png|webp|avif|mp4|webm|mov|m4v)(?=$|\.)/i)?.[1] ?? "bin").toLowerCase();

async function downloadFor(card: Card) {
  const slug = slugify(card.name);
  const photosDir = path.join(PUBLIC_ROOT, slug, "photos");
  const videosDir = path.join(PUBLIC_ROOT, slug, "videos");
  await mkdir(photosDir, { recursive: true });
  await mkdir(videosDir, { recursive: true });

  const assets = await harvestMedia(card.url);
  const seen = new Set<string>();
  const photos: string[] = [];
  const videos: string[] = [];
  let n = 0;

  for (const a of assets) {
    if (a.kind === "image" && photos.length >= MAX_PHOTOS) continue;
    n++;
    const buf = (await fetchBuf(a.url, card.url)) ?? a.buf;
    if (!buf || buf.length < 5 * 1024) continue;

    const hash = createHash("md5").update(buf).digest("hex");
    if (seen.has(hash)) continue;
    seen.add(hash);

    const file = `${slug}-${String(n).padStart(2, "0")}.${extOf(a.url)}`;
    if (a.kind === "video") {
      await writeFile(path.join(videosDir, file), buf);
      videos.push(`${WEB_ROOT}/${slug}/videos/${file}`);
    } else {
      await writeFile(path.join(photosDir, file), buf);
      photos.push(`${WEB_ROOT}/${slug}/photos/${file}`);
    }
  }
  return { photos, videos };
}

/** Reads media already downloaded, for --skip-media reseeds. */
async function readExisting(slug: string) {
  const out = { photos: [] as string[], videos: [] as string[] };
  for (const [key, dir] of [
    ["photos", path.join(PUBLIC_ROOT, slug, "photos")],
    ["videos", path.join(PUBLIC_ROOT, slug, "videos")],
  ] as const) {
    if (!existsSync(dir)) continue;
    const files = (await readdir(dir)).sort();
    for (const f of key === "photos" ? files.slice(0, MAX_PHOTOS) : files) {
      out[key].push(`${WEB_ROOT}/${slug}/${key}/${f}`);
    }
  }
  return out;
}

/* ------------------------------------------------------------------ main */

async function main() {
  console.log("\ncollecting Cavapoo listings from the honestpet API…");
  const { chosen, total, skipped } = await collectCards();
  console.log(
    `found ${total} listings → selected ${chosen.filter((c) => c.sex === "MALE").length} male, ` +
      `${chosen.filter((c) => c.sex === "FEMALE").length} female` +
      (ADD_COUNT ? `  (append mode — ${skipped} already seeded, left untouched)` : "") +
      "\n",
  );
  chosen.forEach((c) =>
    console.log(`  ${c.sex.padEnd(6)} ${c.name.padEnd(12)} ${c.coat.padEnd(7)} ${c.ageWeeks}w  $${c.priceUsd}`),
  );

  const want = ADD_COUNT || PER_SEX * 2;
  if (chosen.length < want) {
    console.warn(`\nonly ${chosen.length} of ${want} pets available — continuing with those.`);
  }
  if (DRY) {
    console.log("\n--dry: nothing written.");
    return;
  }

  if (ADD_COUNT > 0) {
    console.log(`\nappending ${chosen.length} pet(s) — existing rows untouched.\n`);
  } else {
    console.log("\nclearing existing pets…");
    const removed = await prisma.pet.deleteMany({});
    console.log(`  deleted ${removed.count} pet rows (media cascaded)\n`);
  }

  /** `slug` is globally unique, so fall back to a breed-suffixed variant. */
  async function uniqueSlug(name: string) {
    const base = slugify(name);
    if (!(await prisma.pet.findUnique({ where: { slug: base } }))) return base;
    let candidate = `${base}-cavapoo`;
    let n = 2;
    while (await prisma.pet.findUnique({ where: { slug: candidate } })) {
      candidate = `${base}-cavapoo-${n++}`;
    }
    return candidate;
  }

  let i = 0;
  for (const card of chosen) {
    const slug = await uniqueSlug(card.name);
    const media = SKIP_MEDIA ? await readExisting(slug) : await downloadFor(card);

    const ageMonths = Math.max(1, Math.round(card.ageWeeks / 4.345));
    const pet = await prisma.pet.create({
      data: {
        slug,
        name: card.name,
        species: "DOG",
        breedPrimary: "Cavapoo",
        sex: card.sex as Sex,
        ageMonths,
        size: card.coat.toLowerCase() === "toy" ? "TOY" : "SMALL",
        weightLbs: Number((2.2 + card.ageWeeks * 0.24).toFixed(1)),
        color: [card.color, card.coat, card.generation].filter(Boolean).join(" · "),
        bio: buildBio(card, i),
        temperamentNotes: pick(TEMPERAMENT, i),
        energyLevel: "HIGH",
        goodWithKids: "YES",
        goodWithDogs: "YES",
        goodWithCats: "YES",
        isHouseTrained: card.ageWeeks >= 12,
        hasSpecialNeeds: false,
        status: "AVAILABLE",
        intakeSource: "TRANSFER",
        adoptionFeeCents: card.priceUsd * 100,
        isSpayedNeutered: card.ageWeeks >= 16,
        shelterCity: "Los Angeles",
        shelterState: "CA",
        shelterZip: "90013",
        media: {
          create: [
            ...media.photos.map((url, idx) => ({
              url,
              type: MediaType.PHOTO,
              altText: `${card.name}, ${card.color.toLowerCase()} Cavapoo puppy`,
              sortOrder: idx,
              isPrimary: idx === 0,
            })),
            ...media.videos.map((url, idx) => ({
              url,
              type: MediaType.VIDEO,
              altText: `${card.name} video`,
              sortOrder: 100 + idx,
              isPrimary: false,
            })),
          ],
        },
      },
    });

    console.log(
      `  seeded ${pet.name.padEnd(12)} ${card.sex.padEnd(6)} ${String(media.photos.length).padStart(2)} photos, ${media.videos.length} video(s)`,
    );
    i++;
  }

  const count = await prisma.pet.count();
  const withMedia = await prisma.petMedia.count();
  console.log(`\ndone — ${count} pets, ${withMedia} media rows.`);
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(() => prisma.$disconnect());
