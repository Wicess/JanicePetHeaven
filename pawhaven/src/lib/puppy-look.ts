/**
 * A puppy's look, parsed from the catalogue's `color` field, which holds
 * colour, coat, size and generation in one string:
 *
 *   French Bulldog  "Fluffy coat · Blue merle", "Smooth coat · Lilac and tan"
 *   Cavapoo         "Red · Mini · F1B", "Apricot parti · Mini · F1"
 *   Poodle          "Mini Poodle · Silver", "Toy Poodle · Parti (white and black)"
 *   Dachshund       "Mini · Longhaired · Red", "Standard · Smooth · Black and tan dapple"
 *
 * Titles, descriptions and the colour sections on the breed pages all read
 * this, so a puppy is described the same way everywhere, and only with words
 * that its own listing supports.
 */

export type Look = {
  /** "Fluffy"/"Smooth" (French Bulldogs), "Smooth"/"Longhaired"/"Wirehaired" (Dachshunds), else null. */
  coat: "Fluffy" | "Smooth" | "Longhaired" | "Wirehaired" | null;
  /** "Toy", "Mini" or "Standard" as listed, else null. */
  size: "Toy" | "Mini" | "Standard" | null;
  /** "F1", "F1B"… (Cavapoos), else null. */
  generation: string | null;
  /** Display colour, title case: "Lilac & Tan", "Café au Lait", "Parti". */
  colour: string;
  /** Anchor/grouping key: "lilac-and-tan", "cafe-au-lait", "parti". */
  colourKey: string;
};

const SMALL_WORDS = new Set(["and", "au", "de", "of"]);

function titleCase(s: string): string {
  return s
    .split(/\s+/)
    .map((w, i) => (i > 0 && SMALL_WORDS.has(w.toLowerCase()) ? w.toLowerCase() : w.charAt(0).toUpperCase() + w.slice(1).toLowerCase()))
    .join(" ")
    .replace(/\bTri-color\b/i, "Tri-Color")
    .replace(/ and /g, " & ");
}

export function colourKey(colour: string): string {
  return colour
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .toLowerCase()
    .replace(/&/g, " and ")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");
}

export function parseLook(color: string | null | undefined): Look {
  const parts = (color ?? "").split("·").map((p) => p.trim()).filter(Boolean);
  let coat: Look["coat"] = null;
  let size: Look["size"] = null;
  let generation: string | null = null;
  const rest: string[] = [];
  for (const raw of parts) {
    const p = raw.toLowerCase();
    if (/^fluffy( coat)?$/.test(p)) coat = "Fluffy";
    else if (/^smooth( coat| ?haired)?$/.test(p)) coat = "Smooth";
    else if (/^long[- ]?(haired|hair|coat)$/.test(p)) coat = "Longhaired";
    else if (/^wire[- ]?(haired|hair|coat)$/.test(p)) coat = "Wirehaired";
    else if (/^(toy)( poodle)?$/.test(p)) size = "Toy";
    else if (/^(mini|miniature)( poodle| dachshund)?$/.test(p)) size = "Mini";
    else if (/^standard( dachshund)?$/.test(p)) size = "Standard";
    else if (/^f\d+b*$/.test(p)) generation = raw.toUpperCase();
    else rest.push(raw);
  }
  // "Parti (white and black)" is searched as "parti"; the detail stays on the page.
  const base = rest.join(" ").replace(/\s*\(.*\)\s*$/, "").trim();
  const colour = base ? titleCase(base) : "";
  return { coat, size, generation, colour, colourKey: colour ? colourKey(colour) : "" };
}

/** How each breed names its sizes in search: "mini cavapoo", "miniature poodle". */
export function sizeWord(breed: string, size: Look["size"]): string {
  if (!size) return "";
  if (size === "Toy") return "Toy";
  if (size === "Standard") return "Standard";
  return /poodle/i.test(breed) && !/cavapoo/i.test(breed) ? "Miniature" : "Mini";
}

/**
 * "Fluffy Blue Merle French Bulldog", "Red Mini F1B Cavapoo",
 * "Silver Miniature Poodle": the order buyers type them in.
 */
/** The coat word buyers search with: "Fluffy", "Longhaired", "Wirehaired"; smooth is the default and unsaid. */
export const coatWord = (coat: Look["coat"]) => (coat && coat !== "Smooth" ? coat : "");

export function lookPhrase(breed: string, look: Look): string {
  return [coatWord(look.coat), look.colour, sizeWord(breed, look.size), look.generation ?? "", breed]
    .filter(Boolean)
    .join(" ");
}

/** "a"/"an" for the word that follows. */
export const article = (next: string) => (/^[aeiou]/i.test(next.trim()) ? "an" : "a");

/**
 * Join sentences while they fit, never cutting one in half. A description
 * that ends mid-word reads as generated; one that ends on a full stop reads
 * as written.
 */
export function fitSentences(sentences: (string | null | undefined | false)[], max = 158): string {
  let out = "";
  for (const s of sentences) {
    if (!s) continue;
    const next = out ? `${out} ${s.trim()}` : s.trim();
    if (next.length > max) {
      if (!out) return `${next.slice(0, next.lastIndexOf(" ", max - 1))}…`;
      continue;
    }
    out = next;
  }
  return out;
}

/** "Red, apricot and silver" from up to `limit` items. */
export function listPhrase(items: string[], limit = items.length): string {
  const xs = items.slice(0, limit);
  if (xs.length <= 1) return xs[0] ?? "";
  return `${xs.slice(0, -1).join(", ")} and ${xs.at(-1)}`;
}

/**
 * One short, true line about a colour, size or generation, for a puppy's
 * meta description: what a buyer searching that colour wants to know
 * (does it fade, is it standard, how big does it get). General breed facts,
 * never a claim about this puppy's health.
 */
const COLOUR_LINE: Record<string, Record<string, string>> = {
  "French Bulldog": {
    isabella: "Isabella is the palest lilac, a silvery champagne shade.",
    "lilac-and-tan": "Lilac with tan points that stay into adulthood.",
    platinum: "Platinum is cream over lilac: near-white with a pale nose.",
    "blue-fawn": "Fawn with a blue-grey mask and nose.",
    cream: "Cream is one of the AKC-accepted Frenchie colours.",
    "black-and-tan": "Black with tan points: purebred, though not a show colour.",
    "chocolate-brindle": "Brindle striping over chocolate, with light eyes.",
    "blue-merle": "Ask us for both parents' DNA colour results.",
    "fawn-merle": "Ask us for both parents' DNA colour results.",
    "lilac-merle": "Ask us for both parents' DNA colour results.",
    "platinum-merle": "Ask us for both parents' DNA colour results.",
    "blue-and-tan-merle": "Ask us for both parents' DNA colour results.",
    lilac: "Lilac is a dilute chocolate: a grey-brown coat with light eyes.",
    "lilac-fawn": "Fawn with a lilac mask and nose, a dilute colour.",
    blue: "Blue is a dilute black, a slate-grey coat. Not a show colour.",
    "blue-and-tan": "Blue with tan points on the face, chest and legs.",
    brindle: "Brindle is one of the AKC-accepted Frenchie colours.",
    black: "Solid black: purebred, though not a show colour.",
  },
  Cavapoo: {
    red: "Reds often lighten a shade as the adult coat grows in.",
    "deep-red-abstract": "Deep red with small white markings, called abstract.",
    ruby: "Ruby is the Cavalier's solid red.",
    apricot: "Apricot often softens toward cream with age.",
    "apricot-parti": "Mostly white with apricot patches.",
    blenheim: "The Cavalier's chestnut-on-white Blenheim pattern.",
    "tri-color": "Black, white and tan, from the Cavalier side.",
    cream: "A pale coat that shows tear stains, so plan on face cleaning.",
    white: "A white coat that shows tear stains, so plan on face cleaning.",
    black: "Black usually holds its colour into adulthood.",
    "black-and-white": "Black with white markings, a parti pattern.",
  },
  Poodle: {
    red: "Red can lighten toward apricot with age.",
    apricot: "Apricot can lighten a shade as the adult coat grows in.",
    "cafe-au-lait": "Café au lait is born brown and lightens to a milky tan.",
    silver: "Born black, a silver clears to silver by about two years.",
    blue: "Born black, a blue turns slate blue-grey slowly.",
    cream: "A pale coat that shows tear stains, so plan on face cleaning.",
    "jet-black": "Jet black usually holds its colour.",
    parti: "White with solid patches: a pattern, not a health trait.",
    chocolate: "Chocolate Poodles have a liver nose and can lighten with age.",
    "chocolate-phantom": "Phantom: chocolate with tan points on the face and legs.",
    "chocolate-and-white": "Chocolate with white on the chest and paws.",
    "chocolate-merle": "Ask us for both parents' DNA colour results.",
    black: "Black usually holds its colour.",
  },
  Dachshund: {
    red: "Red is the most common Dachshund colour; many darken a shade as adults.",
    cream: "Cream is an AKC-accepted Dachshund colour, often born darker.",
    "black-and-tan": "Black and tan is the classic two-colour Dachshund.",
    "black-and-cream": "Black with cream points, an AKC-accepted two-colour.",
    "chocolate-and-tan": "Chocolate with tan points, a liver nose and lighter eyes.",
    "blue-and-tan": "Blue is a dilute black, accepted by the AKC with tan points.",
    "isabella-and-tan": "Isabella is a dilute chocolate, a fawn-lilac shade.",
    dapple: "One copy of the dapple (merle) gene. Ask for both parents' colour DNA.",
    "black-and-tan-dapple": "One copy of the dapple (merle) gene. Ask for both parents' colour DNA.",
    "blue-and-tan-dapple": "Dapple over a blue coat with tan points. Ask for both parents' colour DNA.",
    "chocolate-and-tan-dapple": "Dapple over chocolate with tan points. Ask for both parents' colour DNA.",
    "cream-dapple": "A dapple (merle) pattern over cream. Ask for both parents' colour DNA.",
    "isabella-and-tan-dapple": "Dapple over Isabella (dilute chocolate). Ask for both parents' colour DNA.",
    chocolate: "Solid chocolate with a liver nose; often lighter eyes.",
    "chocolate-dapple": "One copy of the dapple (merle) gene. Ask for both parents' colour DNA.",
    "red-dapple": "One copy of the dapple (merle) gene. Ask for both parents' colour DNA.",
    piebald: "White with solid patches, a recessive pattern with no hearing risk.",
    brindle: "Dark stripes over a red or tan base.",
    sable: "Red with dark-tipped hairs, most often seen in longhairs.",
    "wild-boar": "Wild boar has banded hairs, a grizzled look common in wirehairs.",
  },
};

const SIZE_LINE: Record<string, Partial<Record<"Toy" | "Mini" | "Standard", string>>> = {
  Cavapoo: { Toy: "Toy Cavapoos usually finish at 8-14 lb.", Mini: "Mini Cavapoos usually finish at 13-25 lb." },
  Poodle: { Toy: "Toy Poodles grow to about 4-6 lb.", Mini: "Miniature Poodles grow to about 10-15 lb." },
  Dachshund: { Mini: "Miniature Dachshunds are 11 lb or under as adults.", Standard: "Standard Dachshunds usually grow to 16-32 lb." },
};

const GENERATION_LINE: Record<string, string> = {
  F1: "As an F1, half Cavalier and half Poodle, with a wavy to curly coat.",
  F1B: "As an F1B, 75% Poodle, with the curliest, lowest-shedding coat.",
};

export function lookLines(breed: string, look: Look): string[] {
  // Generation first for Cavapoos: it is what F1/F1B searchers want to know.
  return [
    look.generation ? GENERATION_LINE[look.generation] : undefined,
    COLOUR_LINE[breed]?.[look.colourKey],
    look.coat === "Fluffy" ? "The fluffy coat needs brushing a few times a week." : undefined,
    look.coat === "Longhaired" ? "The long coat needs brushing a few times a week." : undefined,
    look.coat === "Wirehaired" ? "The wire coat is hand-stripped two or three times a year." : undefined,
    look.size ? SIZE_LINE[breed]?.[look.size] : undefined,
  ].filter((x): x is string => Boolean(x));
}
