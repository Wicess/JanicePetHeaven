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

/* Submission order: what earns traffic first. Puppies homed already are
   still indexable (they prove the breeder is real) but go near the end. */
const ORDER: SiteSection[] = [
  "Main pages",
  "Breeds",
  "Puppies for sale",
  "Delivery by state",
  "Buyer guides",
  "Journal",
  "Shop",
  "Puppies gone home",
  "Legal",
];

async function main() {
  const urls = await getSiteUrls();
  const bySection = new Map<SiteSection, string[]>();
  for (const u of urls) {
    const list = bySection.get(u.section) ?? [];
    if (!list.includes(u.url)) list.push(u.url);
    bySection.set(u.section, list);
  }
  const sections = [
    ...ORDER.filter((s) => bySection.has(s)),
    // Any section added to SiteSection later still lands in the file.
    ...[...bySection.keys()].filter((s) => !ORDER.includes(s)),
  ];
  const total = sections.reduce((n, s) => n + bySection.get(s)!.length, 0);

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
    ``,
    `# ── Then request indexing page by page, top to bottom ──`,
  ];
  for (const s of sections) {
    const list = bySection.get(s)!;
    lines.push("", `# ── ${s} (${list.length}) ──`, ...list);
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
