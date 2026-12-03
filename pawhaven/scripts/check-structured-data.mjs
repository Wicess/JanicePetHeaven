#!/usr/bin/env node
/**
 * Checks every page in the sitemap for structured data Google will reject
 * as a product snippet, the way Search Console does:
 *
 *   - any Product (top level OR nested anywhere, e.g. inside an Offer or an
 *     Organization) must carry offers, review or aggregateRating
 *   - every Offer needs price + priceCurrency; every AggregateOffer needs
 *     lowPrice + priceCurrency
 *   - every ld+json block must parse
 *
 * Why it exists: on 2026-11-04 Search Console flagged "Either offers, review
 * or aggregateRating should be specified" on nearly every page, because the
 * site-wide Organization block listed each breed as an unpriced Product.
 *
 *   node scripts/check-structured-data.mjs http://localhost:3124
 *   node scripts/check-structured-data.mjs https://janicepetheaven.com
 *
 * Exits 1 when anything fails.
 */
const base = (process.argv[2] ?? "http://localhost:3000").replace(/\/$/, "");
const UA = "Mozilla/5.0 (X11; Linux x86_64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/124 Safari/537.36";

const get = async (url) => {
  const r = await fetch(url, { headers: { "user-agent": UA }, redirect: "follow" });
  return { status: r.status, text: await r.text() };
};

const sitemap = (await get(`${base}/sitemap.xml`)).text;
const paths = [...sitemap.matchAll(/<loc>([^<]+)<\/loc>/g)]
  .map((m) => new URL(m[1]).pathname)
  .filter((p, i, a) => a.indexOf(p) === i);

const types = (n) => [].concat(n?.["@type"] ?? []);
const problems = [];

function walk(node, where, path) {
  if (Array.isArray(node)) return node.forEach((n, i) => walk(n, where, `${path}[${i}]`));
  if (!node || typeof node !== "object") return;
  const t = types(node);
  const label = `${where} ${path} ${t.join("/")}${node.name ? ` "${node.name}"` : ""}`;
  if (t.includes("Product") && !node.offers && !node.review && !node.aggregateRating)
    problems.push(`${label}: Product with no offers, review or aggregateRating`);
  if (t.includes("Offer") && node.itemOffered === undefined && !(node.price != null && node.priceCurrency))
    problems.push(`${label}: Offer without price + priceCurrency`);
  if (t.includes("Offer") && node.itemOffered !== undefined && types(node.itemOffered).includes("Product") && !(node.price != null && node.priceCurrency))
    problems.push(`${label}: Offer of a Product without price + priceCurrency`);
  if (t.includes("AggregateOffer") && !(node.lowPrice != null && node.priceCurrency))
    problems.push(`${label}: AggregateOffer without lowPrice + priceCurrency`);
  for (const [k, v] of Object.entries(node)) if (k !== "@context") walk(v, where, `${path}.${k}`);
}

let products = 0;
const queue = [...paths];
await Promise.all(
  Array.from({ length: 6 }, async () => {
    while (queue.length) {
      const p = queue.shift();
      const { status, text } = await get(base + p);
      if (status >= 400) { problems.push(`${p}: HTTP ${status}`); continue; }
      for (const m of text.matchAll(/<script[^>]*application\/ld\+json[^>]*>([\s\S]*?)<\/script>/g)) {
        let data;
        try { data = JSON.parse(m[1]); } catch { problems.push(`${p}: ld+json does not parse`); continue; }
        products += (JSON.stringify(data).match(/"@type":"Product"/g) ?? []).length;
        walk(data, p, "$");
      }
    }
  }),
);

console.log(`${paths.length} pages, ${products} Product items, ${problems.length} problems`);
for (const x of problems) console.log("  " + x);
process.exit(problems.length ? 1 : 0);
