import Link from "next/link";
import type { BreedLook } from "@/lib/breed-stats";
import { KENNEL } from "@/lib/kennel";
import { coatWord, sizeWord } from "@/lib/puppy-look";
import { usd } from "@/lib/seo-copy";
import { petPath } from "@/lib/pet-path";

/**
 * "<Breed> puppies by colour and type": one anchored block per colour and
 * type in stock right now (#isabella, #fluffy, #mini, #f1b…), each listing the
 * puppies in it. Built from live listings, so a colour that sells out
 * disappears instead of becoming an empty page; one breed page instead of
 * thirty thin colour URLs (2026-11-04 keyword map).
 *
 * The notes are general colour facts. Nothing here claims an AKC colour
 * standard for a colour the standard does not accept.
 */

const NOTES: Record<string, Record<string, string>> = {
  "french-bulldog": {
    isabella:
      "Isabella is the palest of the dilute colours, a lilac with a silvery-champagne sheen. It is not an AKC-standard colour. Ask for the parents' health results, because dilute coats can be prone to colour dilution alopecia.",
    "lilac-and-tan": "Lilac with tan points on the face, chest and legs. A non-standard colour; the tan stays as the puppy grows.",
    platinum: "Platinum is cream over a lilac base: a near-white coat with a pale nose. Often confused with cream, which has a black nose.",
    "blue-fawn": "A fawn coat with a blue-grey mask and nose. Dilute and non-standard; ask for the parents' skin and coat history.",
    cream: "Cream is one of the colours the AKC French Bulldog standard accepts.",
    "black-and-tan": "Black with tan points. Purebred, but not an AKC-accepted colour, so not for the show ring.",
    "chocolate-brindle": "Brindle striping over a chocolate base, with light eyes. A non-standard colour.",
    "blue-merle":
      "Merle is not an accepted French Bulldog colour, and two merle parents must never be bred together because of the eye and hearing risk. Ask for both parents' DNA colour results before you reserve.",
    "fawn-merle":
      "Merle is not an accepted French Bulldog colour, and two merle parents must never be bred together because of the eye and hearing risk. Ask for both parents' DNA colour results before you reserve.",
    "lilac-merle":
      "Merle is not an accepted French Bulldog colour, and two merle parents must never be bred together because of the eye and hearing risk. Ask for both parents' DNA colour results before you reserve.",
    "platinum-merle":
      "Merle is not an accepted French Bulldog colour, and two merle parents must never be bred together because of the eye and hearing risk. Ask for both parents' DNA colour results before you reserve.",
    "blue-and-tan-merle":
      "Merle is not an accepted French Bulldog colour, and two merle parents must never be bred together because of the eye and hearing risk. Ask for both parents' DNA colour results before you reserve.",
    lilac:
      "Lilac is chocolate and blue together: a grey-brown dilute coat, usually with light eyes. Not an AKC-standard colour; ask for the parents' skin and coat history.",
    "lilac-fawn": "A fawn coat with a lilac mask and nose. Dilute and non-standard; ask for the parents' skin and coat history.",
    blue:
      "Blue is a dilute of black, a slate-grey coat. Not an AKC-standard colour. Dilute coats can be prone to colour dilution alopecia, so ask for the parents' coat history.",
    "blue-and-tan": "Blue with tan points on the face, chest and legs. A dilute, non-standard colour.",
    brindle: "Brindle, dark striping over a fawn or dark base, is one of the colours the AKC French Bulldog standard accepts.",
    black: "Solid black is purebred, but not an AKC-accepted French Bulldog colour.",
  },
  cavapoo: {
    red: "Reds often lighten a shade as the adult coat comes in. How much depends on the Poodle parent's line.",
    ruby: "Ruby is the Cavalier's solid red. Like most reds, it can soften with age.",
    apricot: "Apricot often softens toward cream over the first two years.",
    "apricot-parti": "Parti means mostly white with apricot patches.",
    blenheim: "Blenheim is the Cavalier's chestnut-on-white pattern.",
    "tri-color": "Black, white and tan, from the Cavalier's tricolour.",
    "deep-red-abstract": "Deep red with small white markings, called abstract.",
    cream: "Cream coats show tear staining, so plan on regular face cleaning.",
    black: "Black usually holds well, though some Poodle lines fade toward grey with age.",
    white: "White coats show tear staining, so plan on regular face cleaning.",
    "black-and-white": "Black with white markings, a parti pattern. Black usually holds its colour.",
  },
  poodle: {
    red: "Red is the richest Poodle colour and can lighten toward apricot with age.",
    apricot: "Apricot can lighten a shade as the adult coat grows in.",
    "cafe-au-lait": "Café au lait is born brown and lightens to a milky tan.",
    silver: "Silver puppies are born black and clear to silver, usually by about two years.",
    blue: "Blue puppies are born black and turn blue-grey slowly.",
    cream: "Cream coats show tear staining, so plan on regular face cleaning.",
    "jet-black": "Jet black usually holds its colour.",
    parti: "Parti is white with solid patches. AKC conformation judging does not accept it, and it has no bearing on health.",
    chocolate: "Chocolate (brown) Poodles have a liver nose and dark amber eyes, and can lighten a shade with age.",
    "chocolate-phantom":
      "Phantom is a solid colour with tan points on the face, chest and legs. AKC conformation judging does not accept it, and it has no bearing on health.",
    "chocolate-and-white": "Chocolate with white on the chest and paws. Not a show pattern, and it has no bearing on health.",
    "chocolate-merle":
      "Merle is not an accepted Poodle colour, and two merle parents must never be bred together. Ask for both parents' DNA colour results before you reserve.",
    black: "Black usually holds its colour.",
  },
  dachshund: {
    red: "Red is the most common Dachshund colour and one the AKC standard accepts. Many red puppies darken a shade as the adult coat comes in.",
    cream: "Cream is an AKC-accepted Dachshund colour. Cream puppies are often born darker and lighten over the first months.",
    "black-and-tan": "Black and tan is the classic two-colour Dachshund, accepted by the AKC standard.",
    "black-and-cream": "Black with cream points, an AKC-accepted two-colour.",
    "chocolate-and-tan": "Chocolate with tan points, with a liver nose and lighter eyes. Accepted by the AKC standard.",
    "blue-and-tan": "Blue is a dilute black, accepted by the AKC with tan points. Dilute coats can be prone to colour dilution alopecia, so ask about the parents' coats.",
    "isabella-and-tan": "Isabella (fawn) is a dilute chocolate, a soft lilac-fawn shade, accepted by the AKC with tan points.",
    dapple: "Dapple is the Dachshund name for merle. One copy is safe and AKC-accepted; two copies (a double dapple) carry a high risk of deafness and eye defects, so dapple should never be bred to dapple. Ask for both parents' colour DNA.",
    "black-and-tan-dapple": "Dapple is the Dachshund name for merle. One copy is safe and AKC-accepted; dapple should never be bred to dapple. Ask for both parents' colour DNA.",
    "blue-and-tan-dapple": "A dapple (merle) pattern over a blue coat with tan points: silver-grey dappling, tan eyebrows, cheeks and legs. One copy of the dapple gene is safe and AKC-accepted; dapple should never be bred to dapple. Ask for both parents' colour DNA.",
    "chocolate-and-tan-dapple": "A dapple (merle) pattern over chocolate with tan points, often with blue or partly blue eyes. One copy of the dapple gene is safe and AKC-accepted; dapple should never be bred to dapple. Ask for both parents' colour DNA.",
    "cream-dapple": "A dapple (merle) pattern over a cream coat: a pale, softly dappled puppy. One copy of the dapple gene is safe; dapple should never be bred to dapple. Ask for both parents' colour DNA.",
    "isabella-and-tan-dapple": "A dapple (merle) pattern over Isabella, the dilute chocolate, with tan points: a pale, light-coated dapple. One copy of the dapple gene is safe; dapple should never be bred to dapple. Ask for both parents' colour DNA.",
    chocolate: "Solid chocolate, with a liver nose and often lighter, amber eyes. Chocolate is accepted by the AKC Dachshund standard.",
    "chocolate-dapple": "Dapple is the Dachshund name for merle. One copy is safe and AKC-accepted; dapple should never be bred to dapple. Ask for both parents' colour DNA.",
    "red-dapple": "Dapple is the Dachshund name for merle. One copy is safe and AKC-accepted; dapple should never be bred to dapple. Ask for both parents' colour DNA.",
    piebald: "Piebald is white with solid patches, from a recessive gene. Unlike a double dapple, it has no known link to deafness or blindness.",
    brindle: "Brindle is dark striping over a red or tan base, an AKC-accepted pattern.",
    sable: "Sable is red with dark-tipped hairs, most often seen in longhaired Dachshunds.",
    "wild-boar": "Wild boar has banded hairs that give a grizzled look, most common in wirehaired Dachshunds.",
  },
};

function Row({ p, breed }: { p: BreedLook; breed: string }) {
  const sex = p.sex === "FEMALE" ? "female" : p.sex === "MALE" ? "male" : "";
  const bits = [
    coatWord(p.look.coat).toLowerCase(),
    sex,
    p.ageMonths != null ? `${p.ageMonths} mo` : "",
    KENNEL.publishPrices && p.adoptionFeeCents > 0 ? usd(p.adoptionFeeCents) : "",
  ].filter(Boolean);
  return (
    <li>
      <Link
        href={petPath({ ...p, breedPrimary: breed })}
        className="flex items-baseline justify-between gap-3 py-2 text-sm transition hover:text-terracotta-dark"
      >
        <span className="font-medium text-ink">{p.name}</span>
        <span className="truncate text-xs text-ink-muted">{bits.join(" · ")}</span>
      </Link>
    </li>
  );
}

export function BreedColourIndex({ slug, breed, looks }: { slug: string; breed: string; looks: BreedLook[] }) {
  if (looks.length === 0) return null;

  const colours = new Map<string, { colour: string; pets: BreedLook[] }>();
  for (const l of looks) {
    if (!l.look.colourKey) continue;
    const g = colours.get(l.look.colourKey) ?? { colour: l.look.colour, pets: [] };
    g.pets.push(l);
    colours.set(l.look.colourKey, g);
  }

  const types: { id: string; label: string; pets: BreedLook[] }[] = [];
  const add = (id: string, label: string, pets: BreedLook[]) => pets.length && types.push({ id, label, pets });
  add("fluffy", `Fluffy ${breed}`, looks.filter((l) => l.look.coat === "Fluffy"));
  add("smooth", `Smooth-coat ${breed}`, looks.filter((l) => l.look.coat === "Smooth"));
  add(sizeWord(breed, "Mini").toLowerCase(), `${sizeWord(breed, "Mini")} ${breed}`, looks.filter((l) => l.look.size === "Mini"));
  add("toy", `Toy ${breed}`, looks.filter((l) => l.look.size === "Toy"));
  add("standard", `Standard ${breed}`, looks.filter((l) => l.look.size === "Standard"));
  add("longhaired", `Longhaired ${breed}`, looks.filter((l) => l.look.coat === "Longhaired"));
  add("wirehaired", `Wirehaired ${breed}`, looks.filter((l) => l.look.coat === "Wirehaired"));
  for (const g of [...new Set(looks.map((l) => l.look.generation).filter(Boolean))].sort() as string[]) {
    add(g.toLowerCase(), `${g} ${breed}`, looks.filter((l) => l.look.generation === g));
  }

  const notes = NOTES[slug] ?? {};
  const groups = [...colours.entries()].sort((a, b) => b[1].pets.length - a[1].pets.length);

  return (
    <section aria-labelledby="by-colour" className="border-b border-ink/10">
      <div className="container py-12 md:py-16">
        <h2 id="by-colour" className="font-display text-3xl tracking-tight md:text-4xl">
          {breed} puppies by colour and type
        </h2>
        <nav aria-label={`${breed} colours and types`} className="mt-6 flex flex-wrap gap-2">
          {[...types.map((t) => ({ id: t.id, label: t.label.replace(` ${breed}`, ""), n: t.pets.length })),
            ...groups.map(([id, g]) => ({ id, label: g.colour, n: g.pets.length }))].map((c) => (
            <a
              key={c.id}
              href={`#${c.id}`}
              className="inline-flex items-center gap-1.5 rounded-full border border-ink/15 bg-cream-50 px-3.5 py-1.5 text-xs font-medium transition hover:border-ink"
            >
              {c.label}
              <span className="tabular-nums text-ink-muted">{c.n}</span>
            </a>
          ))}
        </nav>

        <div className="mt-10 grid gap-x-10 gap-y-10 md:grid-cols-2 xl:grid-cols-3">
          {groups.map(([id, g]) => (
            <div key={id} id={id} className="scroll-mt-24">
              <h3 className="font-display text-xl tracking-tight">
                {g.colour} {breed} puppies for sale
              </h3>
              {notes[id] ? <p className="mt-2 text-sm leading-relaxed text-ink-soft">{notes[id]}</p> : null}
              <ul className="mt-3 divide-y divide-cream-300 border-y border-cream-300">
                {g.pets.map((p) => (
                  <Row key={p.slug} p={p} breed={breed} />
                ))}
              </ul>
            </div>
          ))}
          {types.map((t) => (
            <div key={t.id} id={t.id} className="scroll-mt-24">
              <h3 className="font-display text-xl tracking-tight">{t.label} puppies for sale</h3>
              <ul className="mt-3 divide-y divide-cream-300 border-y border-cream-300">
                {t.pets.map((p) => (
                  <Row key={p.slug} p={p} breed={breed} />
                ))}
              </ul>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
