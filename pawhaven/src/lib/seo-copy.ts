import { KENNEL, homeBase } from "@/lib/kennel";
import { nearbyCity, type PriceRange } from "@/lib/breed-faqs";
import type { BreedLook } from "@/lib/breed-stats";
import { fitSentences, listPhrase, sizeWord } from "@/lib/puppy-look";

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

/** ", near Charlotte" when the kennel's town has a known nearby city. */
export function nearPhrase(): string {
  const near = nearbyCity();
  return near ? `, near ${near.city}` : "";
}

/**
 * Where the puppies are raised, with its preposition: " in Waxhaw, NC, near
 * Charlotte" once a home town is saved in /admin/settings, " at home" until then.
 * Used as `raised${raisedIn()}`.
 */
export const raisedIn = () => {
  const base = homeBase();
  return base ? ` in ${base}${nearPhrase()}` : " at home";
};

/**
 * Breed-page titles and descriptions, written from what is in stock right
 * now (2026-11-04 keyword map: buyers search French Bulldogs by colour, and
 * Cavapoos and Poodles by size, generation and colour). A colour that sells
 * out drops out of the title on the next render. Merle is never put in a
 * title or description: it is not an accepted French Bulldog colour, and
 * we do not lead with it.
 */
type BreedWords = {
  /** Colour keys in the order buyers search them, with the word used in a title. */
  titleColours: [key: string, word: string][];
  /** Colour keys in search order for the description. */
  textColours: string[];
};

const BREED_WORDS: Record<string, BreedWords> = {
  "french-bulldog": {
    titleColours: [
      ["lilac", "Lilac"],
      ["isabella", "Isabella"],
      ["blue", "Blue"],
      ["blue-and-tan", "Blue & Tan"],
      ["cream", "Cream"],
      ["brindle", "Brindle"],
      ["platinum", "Platinum"],
      ["lilac-and-tan", "Lilac & Tan"],
      ["blue-fawn", "Blue Fawn"],
      ["black-and-tan", "Black & Tan"],
    ],
    textColours: ["lilac", "isabella", "blue", "blue-and-tan", "cream", "brindle", "blue-fawn", "lilac-fawn", "black-and-tan", "black", "platinum", "lilac-and-tan", "chocolate-brindle"],
  },
  cavapoo: {
    titleColours: [
      ["red", "Red"],
      ["ruby", "Ruby"],
      ["apricot", "Apricot"],
      ["blenheim", "Blenheim"],
    ],
    textColours: ["red", "ruby", "apricot", "blenheim", "tri-color", "apricot-parti", "deep-red-abstract", "cream", "black", "black-and-white", "white"],
  },
  poodle: {
    titleColours: [
      ["red", "Red"],
      ["chocolate", "Chocolate"],
      ["chocolate-phantom", "Phantom"],
      ["apricot", "Apricot"],
      ["cafe-au-lait", "Café au Lait"],
      ["parti", "Parti"],
      ["silver", "Silver"],
    ],
    textColours: ["red", "chocolate", "chocolate-phantom", "apricot", "cafe-au-lait", "parti", "cream", "black", "chocolate-and-white", "silver", "blue", "jet-black"],
  },
  dachshund: {
    titleColours: [
      ["dapple", "Dapple"],
      ["chocolate-and-tan-dapple", "Chocolate Dapple"],
      ["blue-and-tan-dapple", "Blue Dapple"],
      ["black-and-tan-dapple", "Silver Dapple"],
      ["red", "Red"],
      ["black-and-tan", "Black & Tan"],
      ["piebald", "Piebald"],
      ["chocolate-and-tan", "Chocolate & Tan"],
      ["cream", "Cream"],
      ["isabella-and-tan", "Isabella"],
      ["brindle", "Brindle"],
    ],
    textColours: ["chocolate-and-tan-dapple", "blue-and-tan-dapple", "black-and-tan-dapple", "cream-dapple", "isabella-and-tan-dapple", "chocolate", "dapple", "red", "black-and-tan", "piebald", "chocolate-and-tan", "cream", "isabella-and-tan", "blue-and-tan", "brindle", "sable", "wild-boar", "chocolate-dapple", "black-and-cream"],
  },
};

/** Proper-noun colours keep their capital in a sentence. */
const colourInText = (colour: string) =>
  /^(Isabella|Blenheim)/.test(colour) ? colour : colour.toLowerCase();

/** Fit "Base · A, B, C" into ~60 characters, adding words while they fit. */
function fitTitle(base: string, words: string[], max = 60): string {
  let out = base;
  let sep = " · ";
  for (const w of words) {
    const next = `${out}${sep}${w}`;
    if (next.length > max) break;
    out = next;
    sep = ", ";
  }
  return out;
}

/** Sizes in stock, in the words each breed is searched with. */
function sizesInStock(slug: string, breed: string, looks: BreedLook[]): string {
  const has = (s: "Mini" | "Toy" | "Standard") => looks.some((l) => l.look.size === s);
  const mini = sizeWord(breed, "Mini");
  if (slug === "dachshund") {
    if (has("Mini") && has("Standard")) return `${mini} & Standard`;
    if (has("Standard")) return "Standard";
    if (has("Mini")) return mini;
  }
  if (slug === "poodle" || slug === "cavapoo") {
    if (has("Mini") && has("Toy")) return `${mini} & Toy`;
    if (has("Toy")) return "Toy";
    if (has("Mini")) return mini;
  }
  return "";
}

export function breedTitle(slug: string, breed: string, looks: BreedLook[]): string {
  const words = BREED_WORDS[slug];
  const inStock = new Set(looks.map((l) => l.look.colourKey));
  const sizes = sizesInStock(slug, breed, looks);
  const base = `${sizes ? `${sizes} ` : ""}${breed} Puppies for Sale`;
  const extras: string[] = [];
  if (slug === "french-bulldog" && looks.some((l) => l.look.coat === "Fluffy")) extras.push("Fluffy");
  if (slug === "cavapoo") {
    const gens = [...new Set(looks.map((l) => l.look.generation).filter(Boolean))].sort() as string[];
    if (gens.length) extras.push(gens.join(" & "));
  }
  for (const [key, word] of words?.titleColours ?? []) if (inStock.has(key)) extras.push(word);
  return fitTitle(base, extras);
}

export function breedDescription(
  slug: string,
  breed: string,
  looks: BreedLook[],
  range: PriceRange | null | undefined,
): string {
  const words = BREED_WORDS[slug];
  const byKey = new Map(looks.map((l) => [l.look.colourKey, l.look.colour]));
  const colours = (words?.textColours ?? [...byKey.keys()])
    .filter((k) => byKey.has(k))
    .map((k) => colourInText(byKey.get(k)!).replace(/ & /g, " & "));
  const from = fromPrice(range);
  const count = looks.length;
  const sizes = sizesInStock(slug, breed, looks).replace("&", "and");
  const fluffy = looks.some((l) => l.look.coat === "Fluffy");
  const smooth = looks.some((l) => l.look.coat === "Smooth");
  const gens = [...new Set(looks.map((l) => l.look.generation).filter(Boolean))].sort() as string[];

  const subject =
    slug === "french-bulldog"
      ? `${fluffy && smooth ? "fluffy and smooth " : fluffy ? "fluffy " : ""}French Bulldog puppies`
      : slug === "cavapoo"
        ? `${sizes ? `${sizes} ` : ""}Cavapoo puppies${gens.length ? `, ${listPhrase(gens)},` : ""}`
        : `${sizes ? `${sizes} ` : ""}${breed} puppies`;

  // Try the longest colour list that still fits, down to two colours.
  const tail: Record<string, string> = {
    "french-bulldog": "Driven to your door or flown in-cabin, never cargo.",
    cavapoo: `Raised${raisedIn()}, delivered to all 50 states.`,
    poodle: `Low-shedding, raised${raisedIn()}, delivered nationwide.`,
    dachshund: "Health-tested parents, delivered to all 50 states, never cargo.",
  };
  // Nothing listed yet: describe the program, never a count of zero.
  if (!count) {
    return clampDescription(
      slug === "dachshund"
        ? `Miniature and Standard Dachshund puppies from parents eye, knee and DNA tested. Delivered to all 50 states, never cargo.`
        : `${breed} puppies from health-tested parents. Delivered to all 50 states, never cargo.`,
    );
  }
  for (let n = Math.min(colours.length, 6); n >= 0; n--) {
    const lead =
      `${count ? `${count} ` : ""}${subject}${n ? ` in ${listPhrase(colours, n)}` : ""}${from ? `, ${from}` : ""}.`;
    const text = fitSentences([lead, tail[slug] ?? "Health-tested parents, delivered to all 50 states, never cargo."]);
    if (text.length <= 158 && !text.endsWith("…") && text.includes(tail[slug] ?? "Health-tested")) {
      return text.charAt(0).toUpperCase() + text.slice(1);
    }
  }
  return clampDescription(`${count} ${subject}${from ? `, ${from}` : ""}. ${tail[slug] ?? ""}`);
}

/**
 * The home page description, from live stock: "Fluffy & smooth Frenchies,
 * Mini & Toy Cavapoos and Miniature Poodles raised in Waxhaw, NC…".
 */
export function homeDescription(byBreed: Map<string, BreedLook[]>, all: PriceRange | null): string {
  const fr = byBreed.get("French Bulldog") ?? [];
  const cv = byBreed.get("Cavapoo") ?? [];
  const pd = byBreed.get("Poodle") ?? [];
  const dx = byBreed.get("Dachshund") ?? [];
  const fluffy = fr.some((l) => l.look.coat === "Fluffy");
  const smooth = fr.some((l) => l.look.coat === "Smooth");
  const parts = [
    fr.length ? `${fluffy && smooth ? "Fluffy & smooth " : fluffy ? "Fluffy " : ""}Frenchies` : "",
    cv.length ? `${sizesInStock("cavapoo", "Cavapoo", cv) ? `${sizesInStock("cavapoo", "Cavapoo", cv)} ` : ""}Cavapoos` : "",
    pd.length ? `${sizesInStock("poodle", "Poodle", pd) ? `${sizesInStock("poodle", "Poodle", pd)} ` : ""}Poodles` : "",
    dx.length ? "Dachshunds" : "",
  ].filter(Boolean);
  const from = fromPrice(all);
  const lead = `${listPhrase(parts)} raised${raisedIn()}${from ? `, ${from}` : ""}.`;
  return (
    [`${lead} Delivered to all 50 states, never by cargo.`, `${lead} Delivered to all 50 states.`].find((d) => d.length <= 158) ??
    fitSentences([lead, "Delivered to all 50 states."])
  );
}

/** Cap a description at a word boundary, under Google's ~160-character cut. */
export function clampDescription(text: string, max = 158): string {
  const raw = text.replace(/\s+/g, " ").trim();
  const t = raw.charAt(0).toUpperCase() + raw.slice(1);
  if (t.length <= max) return t;
  const cut = t.slice(0, max - 1);
  return `${cut.slice(0, cut.lastIndexOf(" "))}…`;
}
