import { KENNEL } from "@/lib/kennel";
import { businessFacts } from "@/lib/business-facts";
import { BREED_PROGRAMS } from "@/lib/breed-programs";
import type { PriceRange } from "@/lib/breed-faqs";

const usd = (cents: number) =>
  `$${Math.round(cents / 100).toLocaleString("en-US")}`;

/**
 * The price answer. With live ranges it quotes real numbers — what answer
 * engines cite for "how much does a puppy cost" — and without them it still
 * says where the price is, so the homepage selection needs no query.
 */
function priceAnswer(prices?: Map<string, PriceRange>): string {
  const where = KENNEL.publishPrices
    ? "Every puppy's price is shown on its own page"
    : "Each puppy's exact price is in its information pack";
  const ranges =
    KENNEL.publishPrices && prices
      ? BREED_PROGRAMS.map((b) => ({ b, r: prices.get(b.breed) }))
          .filter(({ r }) => r && r.count > 0)
          .map(({ b, r }) => `${b.breed}s ${usd(r!.minCents)}–${usd(r!.maxCents)}`)
      : [];
  return (
    (ranges.length ? `Our puppies currently range: ${ranges.join(", ")}. ` : "") +
    `${where}; it varies by breed, colour, coat, size and sex, and nothing is added afterwards except optional delivery.`
  );
}

/*
 * The buyer FAQ, shared by /faq (full list + FAQPage schema) and the
 * homepage (a short selection). One source so the two can never disagree.
 */

export interface FaqGroup {
  title: string;
  questions: { q: string; a: string }[];
}

/** "A, B and C" from the live (admin-editable) programs. */
function breedList() {
  const breeds = BREED_PROGRAMS.map((b) => b.breed);
  return breeds.length > 1
    ? `${breeds.slice(0, -1).join(", ")} and ${breeds.at(-1)}`
    : (breeds[0] ?? "");
}

/* Buyer questions, answered answer-first: the opening sentence of each is
   what AI answers and featured snippets lift. Every fact here matches the
   breed pages, the state pages and the reservation flow — the previous copy
   described a rescue (spay/neuter included, "tax-deductible" fees), which was
   wrong for a breeder and contradicted the rest of the site. */
/**
 * Built per call, not at import: the location, licence and phone come from
 * KENNEL's live (admin-editable) values.
 */
export function getFaq(prices?: Map<string, PriceRange>): FaqGroup[] {
  const base = `${KENNEL.postal.addressLocality}, ${KENNEL.postal.addressRegion}`;
  return [
  {
    title: "Buying a puppy",
    questions: [
      {
        q: "How do I buy a puppy from you?",
        a: `Choose a puppy${KENNEL.publishPrices ? " (each one's price is on its page)" : ""}, request its information pack (both parents' health results and the contract arrive by email in minutes), meet the puppy and its mother on a live video call, then reserve with a refundable deposit. The balance is due at handover, when we deliver the puppy or you collect.`,
      },
      {
        q: "Which breeds do you sell?",
        a: `${breedList()} puppies, all raised in our home in ${base}. We keep the list short so every parent can be health tested properly before breeding.`,
      },
      {
        q: "Is the deposit refundable?",
        a: "Yes. Change your mind within two weeks of reserving and the deposit comes back in full — no restocking fee, no admin charge.",
      },
      {
        q: "Can I visit and meet the parents?",
        a: `Yes, by appointment at our home in ${base}. If you can't travel, we'll show you the puppy and its mother on a live video call before you pay anything.`,
      },
    ],
  },
  {
    title: "Price & what's included",
    questions: [
      {
        q: "How much does a puppy cost?",
        a: priceAnswer(prices),
      },
      {
        q: "What's included in the price?",
        a: "A full vet exam, vaccinations to date, deworming, microchip registration, the puppy's records and our written health guarantees. Delivery is the only optional extra, quoted before you pay.",
      },
    ],
  },
  {
    title: "Health & guarantees",
    questions: [
      {
        q: "Are the parents health tested?",
        a: `Yes, every parent before every mating. Tests depend on the breed — for example OFA cardiac, patella and eye exams and Embark DNA panels — and results come from the testing body, not from us. Each breed page lists its tests.`,
      },
      {
        q: "What health guarantee do your puppies come with?",
        a: "Three. A 10-day health guarantee — have your own vet examine the puppy within ten days, and if they find a congenital problem you choose a full refund or treatment up to the purchase price. A 2-year genetic guarantee for hereditary conditions diagnosed before the second birthday. And a lifetime take-back: if you ever can't keep the dog, they come back to us at no fee.",
      },
    ],
  },
  {
    title: "Delivery",
    questions: [
      {
        q: "Do you deliver puppies to my state?",
        a: `Yes — to all 50 states and DC. Within about ${KENNEL.delivery.groundMaxMiles} miles of ${base} a staff member drives the puppy to your door; further away, a flight nanny flies with the puppy in the cabin and hands over at your nearest major airport.`,
      },
      {
        q: "Do you ship puppies as air cargo?",
        a: "Never. Cargo is the riskiest way to move a puppy, and short-nosed breeds like French Bulldogs are banned from it. Our puppies travel by road with a staff member or in the cabin with a flight nanny.",
      },
      {
        q: "How much does delivery cost?",
        a: "It depends on the method and your address, so we quote it per puppy in the information pack, before you pay anything. Collecting in person is free.",
      },
    ],
  },
  {
    title: "Safety",
    questions: [
      {
        q: "How do I know you're not a puppy scam?",
        a: `Check four things on any breeder, including us: a live video call with the puppy and its mother, a licence you can look up${businessFacts().usdaLicence ? ` (ours is USDA #${businessFacts().usdaLicence})` : ""}, payment details sent from the breeder's own domain and confirmed by phone, and photos that don't turn up elsewhere in a reverse-image search. Our payment details only come from an @${KENNEL.domain} address.`,
      },
    ],
  },
  ];
}

/** Questions shown on the homepage, by exact wording. */
const HOME_QUESTIONS = [
  "How do I buy a puppy from you?",
  "Do you deliver puppies to my state?",
  "Do you ship puppies as air cargo?",
  "What health guarantee do your puppies come with?",
  "Is the deposit refundable?",
  "How do I know you're not a puppy scam?",
];

export function getHomeFaq() {
  const all = getFaq().flatMap((g) => g.questions);
  return HOME_QUESTIONS.map((q) => {
    const hit = all.find((x) => x.q === q);
    if (!hit) throw new Error(`HOME_FAQ: "${q}" is not in FAQ`);
    return hit;
  });
}
