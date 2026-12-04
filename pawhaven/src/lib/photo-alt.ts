import { article, coatWord, parseLook, sizeWord } from "@/lib/puppy-look";

/**
 * Alt text for a puppy's photos and videos, built from the listing itself
 * when the page renders: "Jazz, a male fluffy cream French Bulldog puppy",
 * then "Jazz the fluffy cream French Bulldog puppy, photo 3 of 8".
 *
 * It is never stored. Alt text written once and saved goes on describing a
 * colour after the colour field is corrected (2026-11-04: 45 listings had
 * the wrong colour, and every saved alt repeated it). Read from the row, it
 * can only say what the listing says.
 */
type AltPet = {
  name: string;
  breedPrimary: string | null;
  color: string | null;
  sex?: string | null;
};

/** "fluffy cream French Bulldog", "Blenheim mini F1B Cavapoo", "red miniature Poodle". */
export function lookWords(p: AltPet): string {
  const breed = p.breedPrimary ?? "";
  const look = parseLook(p.color);
  const colour = /^(Isabella|Blenheim)/.test(look.colour) ? look.colour : look.colour.toLowerCase();
  return [
    coatWord(look.coat).toLowerCase(),
    colour,
    sizeWord(breed, look.size).toLowerCase(),
    look.generation ?? "",
    breed,
  ]
    .filter(Boolean)
    .join(" ");
}

const sexWord = (sex?: string | null) => (sex === "MALE" ? "male" : sex === "FEMALE" ? "female" : "");

/** Alt for photo `index` (0-based) of `total`. The lead photo gets the full description. */
export function petPhotoAlt(p: AltPet, index = 0, total = 1): string {
  const look = lookWords(p);
  if (index === 0) {
    const desc = [sexWord(p.sex), look].filter(Boolean).join(" ");
    return desc ? `${p.name}, ${article(desc)} ${desc} puppy` : p.name;
  }
  return look ? `${p.name} the ${look} puppy, photo ${index + 1} of ${total}` : `${p.name}, photo ${index + 1} of ${total}`;
}

export function petVideoAlt(p: AltPet): string {
  const look = lookWords(p);
  return look ? `Video of ${p.name}, the ${look} puppy` : `Video of ${p.name}`;
}
