/**
 * Writes urls-to-index.txt: every indexable URL, grouped by section in
 * priority order, ready to paste into Google Search Console (URL
 * inspection → Request indexing) or Bing Webmaster Tools (URL submission).
 *
 *   npm run urls
 *
 * Built from the same getSiteUrls() that serves /sitemap.xml, /urls.txt and
 * /site-map, so the file can never list a page the sitemap doesn't — and
 * never a private or noindex one. Re-run after adding puppies, posts or
 * products.
 */

import { writeFileSync } from "node:fs";
import { getSiteUrls, type SiteSection } from "@/lib/site-urls";
import { SITE } from "@/lib/seo";
import { db } from "@/lib/db";

const OUT = "urls-to-index.txt";

/* Submission order. AI answer engines (ChatGPT, Perplexity, Copilot, AI
   Overviews) cite question-shaped pages, so the FAQ, buyer guides and breed
   hubs go first. The individual puppy listings go last: they were imported
   from another site's listings (scripts/seed-*.ts) and should not be pushed
   for indexing until the owner confirms each one is a real puppy here. */
const AIO_FIRST = ["/faq", "/guides", "/breeds", "/adoption-process", "/puppies-for-sale"];

const ORDER: SiteSection[] = [
  "Main pages",
  "Buyer guides",
  "Breeds",
  "Delivery by state",
  "Journal",
  "Shop",
  "Puppies for sale",
  "Puppies gone home",
  "Legal",
];

async function main() {
  const urls = await getSiteUrls();
  const aio = AIO_FIRST.map((p) => `${SITE.url}${p}`).filter((u) =>
    urls.some((x) => x.url === u),
  );
  const bySection = new Map<SiteSection, string[]>();
  for (const u of urls) {
    const list = bySection.get(u.section) ?? [];
    if (!list.includes(u.url) && !aio.includes(u.url)) list.push(u.url);
    bySection.set(u.section, list);
  }
  const sections = [
    ...ORDER.filter((s) => bySection.has(s)),
    // Any section added to SiteSection later still lands in the file.
    ...[...bySection.keys()].filter((s) => !ORDER.includes(s)),
  ];
  const total =
    aio.length + sections.reduce((n, s) => n + bySection.get(s)!.length, 0);

  const lines = [
    `# ${SITE.name} — URLs to submit for indexing (Google Search Console / Bing)`,
    `# Generated: ${new Date().toISOString()}`,
    `# Site: ${SITE.url}`,
    `# Total URLs: ${total}`,
    `# Regenerate any time with:  npm run urls`,
    `#`,
    `# Only indexable pages are listed. Admin, account, cart, checkout and the`,
    `# information-pack form are blocked in robots.txt and must not be submitted.`,
    ``,
    `# ── FASTEST PATH: submit these once in GSC > Sitemaps and Bing > Sitemaps ──`,
    `${SITE.url}/sitemap.xml`,
    `${SITE.url}/urls.txt`,
    `# Plain-text summary for AI assistants (not a page; do not request indexing):`,
    `# ${SITE.url}/llms.txt`,
    ``,
    `# ── Then request indexing page by page, top to bottom ──`,
    ``,
    `# ── AI-answer priority: FAQ, guides and hubs (${aio.length}) ──`,
    ...aio,
  ];
  for (const s of sections) {
    const list = bySection.get(s)!;
    if (!list.length) continue;
    const note =
      s === "Puppies for sale"
        ? " — hold until the owner confirms these listings (see AIO report)"
        : "";
    lines.push("", `# ── ${s} (${list.length})${note} ──`, ...list);
  }
  writeFileSync(OUT, lines.join("\n") + "\n");

  console.log(`wrote ${total} URLs to ${OUT}`);
  for (const s of sections) console.log(`  ${s.padEnd(20)} ${bySection.get(s)!.length}`);
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(() => db.$disconnect());
