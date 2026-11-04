import { lookWords } from "@/lib/photo-alt";

/**
 * A puppy's public address says what the puppy is:
 *   /adopt/jazz-fluffy-cream-french-bulldog-puppy
 *   /adopt/alfie-blenheim-mini-f1b-cavapoo-puppy
 *   /adopt/baxter-chocolate-phantom-miniature-poodle-puppy
 *
 * The database still keys each puppy by its short slug ("jazz"). The words
 * after it are built from the listing whenever a link is drawn, never
 * stored, so the address can't go on naming a colour after the listing is
 * corrected. When the words change, the old address 301s to the new one (see
 * findPetByUrlSlug), and the bare slug ("/adopt/jazz") keeps working the
 * same way for every link already out in the world.
 */
type UrlPet = {
  slug: string;
  name?: string;
  breedPrimary: string | null;
  color: string | null;
};

const kebab = (s: string) =>
  s
    .normalize("NFKD")
    .replace(/[̀-ͯ]/g, "")
    .toLowerCase()
    .replace(/&/g, " and ")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");

export function petUrlSlug(p: UrlPet): string {
  const look = kebab(lookWords({ name: p.name ?? "", breedPrimary: p.breedPrimary, color: p.color }));
  // "fred-poodle" + "red-miniature-poodle": don't say a word twice in a row.
  const slugWords = new Set(p.slug.split("-"));
  const words = look.split("-").filter(Boolean);
  while (words.length && slugWords.has(words[0])) words.shift();
  return [p.slug, ...words, "puppy"].join("-");
}

export function petPath(p: UrlPet): string {
  return `/adopt/${petUrlSlug(p)}`;
}
