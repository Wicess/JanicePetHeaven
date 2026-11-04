import { KENNEL } from "@/lib/kennel";
import { nearbyCity, type PriceRange } from "@/lib/breed-faqs";

/**
 * Title and description wording, written for the words buyers actually type:
 * "french bulldog puppies for sale near me", "cavapoo puppies for sale",
 * "toy poodle puppies for sale", "puppies for sale in texas". The breed and
 * "puppies for sale" go first, so they survive Google's ~60-character cut.
 *
 * Every number (price, how many are listed) is read live from the catalogue
 * and is left out when there is nothing to back it. A claim the data cannot
 * prove is never put in a title (~/.claude/seo-guidelines.md).
 */

export const usd = (cents: number) => `$${Math.round(cents / 100).toLocaleString("en-US")}`;

/** "from $2,450", or "" when prices are hidden or nothing is listed. */
export function fromPrice(range: PriceRange | null | undefined): string {
  if (!KENNEL.publishPrices || !range || range.count <= 0 || range.minCents <= 0) return "";
  return `from ${usd(range.minCents)}`;
}

/** Totals across every breed, for the home and catalogue pages. */
export function overall(stats: Map<string, PriceRange>): PriceRange | null {
  const all = [...stats.values()].filter((r) => r.count > 0);
  if (all.length === 0) return null;
  return {
    count: all.reduce((n, r) => n + r.count, 0),
    minCents: Math.min(...all.map((r) => r.minCents).filter((c) => c > 0)),
    maxCents: Math.max(...all.map((r) => r.maxCents)),
  };
}

/**
 * The pet's `color` field holds colour, size and generation together
 * ("White · Mini · F1B", "Smooth coat · Isabella"). Split it the way buyers
 * search: size first ("mini cavapoo"), then colour; generation and coat stay
 * out of the title but go in the description.
 */
const SIZES = /^(teacup|toy|mini|miniature|medium|standard|maxi)$/i;
const GENERATION = /^(f\d+b*|multi-?gen(eration)?|multigen)$/i;
export function puppyTraits(color: string | null | undefined) {
  const parts = (color ?? "").split(/\s*[·|,/]\s*/).map((p) => p.trim()).filter(Boolean);
  const size = parts.find((p) => SIZES.test(p)) ?? "";
  const generation = parts.find((p) => GENERATION.test(p)) ?? "";
  const coat = parts.find((p) => /coat|fluffy|long ?hair/i.test(p)) ?? "";
  const colour = parts.filter((p) => p !== size && p !== generation && p !== coat).join(" ");
  return { size, colour, generation, coat };
}

/** ", near Charlotte" when the kennel's town has a known nearby city. */
export function nearPhrase(): string {
  const near = nearbyCity();
  return near ? `, near ${near.city}` : "";
}

/** Where the puppies are raised: "Waxhaw, NC, near Charlotte". */
export const raisedIn = () => `${KENNEL.postal.addressLocality}, ${KENNEL.postal.addressRegion}${nearPhrase()}`;

/**
 * Breed-hub titles from the 2026-11-04 keyword map: the head term first
 * ("french bulldog puppies for sale"), then the differentiator buyers search
 * for ("never shipped cargo", "mini & toy", "nationwide"). Any breed added in
 * the admin falls back to the same pattern.
 */
const BREED_TITLE: Record<string, string> = {
  "french-bulldog": "French Bulldog Puppies for Sale · Never Shipped Cargo",
  cavapoo: "Cavapoo Puppies for Sale · Mini & Toy · Nationwide",
  poodle: "Toy & Miniature Poodle Puppies for Sale",
};
export const breedTitle = (slug: string, breed: string) =>
  BREED_TITLE[slug] ?? `${breed} Puppies for Sale · Nationwide Delivery`;

/** The breed as buyers name it in a sentence, with the sizes they add. */
const BREED_TEXT: Record<string, string> = {
  "french-bulldog": "French Bulldog",
  cavapoo: "mini and toy Cavapoo",
  poodle: "Toy and Miniature Poodle",
};

export function breedDescription(slug: string, breed: string, range: PriceRange | null | undefined): string {
  const from = fromPrice(range);
  const lead = `${range?.count ? `${range.count} ` : ""}${BREED_TEXT[slug] ?? breed} puppies for sale${from ? ` ${from}` : ""}, raised in ${raisedIn()}.`;
  const tail: Record<string, string> = {
    "french-bulldog": "Driven to your door or flown in-cabin, never cargo.",
    cavapoo: "Low-shedding coats, delivered to all 50 states.",
    poodle: "Low-shedding, delivered to all 50 states.",
  };
  return clampDescription(`${lead} ${tail[slug] ?? "Health-tested parents, delivered to all 50 states, never cargo."}`);
}

/** Cap a description at a word boundary, under Google's ~160-character cut. */
export function clampDescription(text: string, max = 158): string {
  const raw = text.replace(/\s+/g, " ").trim();
  const t = raw.charAt(0).toUpperCase() + raw.slice(1);
  if (t.length <= max) return t;
  const cut = t.slice(0, max - 1);
  return `${cut.slice(0, cut.lastIndexOf(" "))}…`;
}
