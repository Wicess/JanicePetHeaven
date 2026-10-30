import { KENNEL } from "@/lib/kennel";
import type { BreedProgramMeta } from "@/lib/breed-programs";
import { businessFacts, confirmByPhone } from "@/lib/business-facts";

/**
 * Question-and-answer content for the breed hubs.
 *
 * Written in the shape generative engines actually cite. The peer-reviewed GEO
 * work found the biggest lifts come from quotations (+41%), statistics (+32%)
 * and citations to a source (+30%), and that retrieval weights the opening of
 * a passage heavily — so each answer leads with the direct answer, then a
 * concrete number, then who says so. Vague reassurance ranks nowhere.
 *
 * These are generated per breed rather than hand-written four times so a new
 * program gets a complete hub the day it is added.
 */

export type Faq = { question: string; answer: string };

const ownershipCost: Record<string, string> = {
  "french-bulldog":
    "Budget $1,800-$3,000 a year after purchase. Pet insurance for the breed runs $90-$160 a month, and around 1 in 4 French Bulldogs need soft-palate or nares surgery costing $2,000-$5,500.",
  cavapoo:
    "Budget $1,500-$2,600 a year after purchase. Grooming is the largest line - a professional groom every 6-8 weeks at $70-$120 - followed by insurance, which matters more than usual because of the Cavalier heart risk.",
  poodle:
    "Budget $1,400-$2,400 a year after purchase, mostly grooming every 4-6 weeks and dental care. Toy and Miniature Poodles often live 14-17 years, so the lifetime total is higher than the annual figure suggests.",
};

/** Adult size, as a buyer would ask it. Answer first, then the caveat. */
const adultSize: Record<string, string> = {
  "french-bulldog":
    "Most adult French Bulldogs weigh 16-28 lb and stand 11-13 inches at the shoulder. Fluffy-coat Frenchies are the same size as smooth-coat ones; the coat is the only difference.",
  cavapoo:
    "An adult Cavapoo usually weighs 8-25 lb. Toy Cavapoos (bred from a Toy Poodle) tend to finish at 8-14 lb and Mini Cavapoos at 13-25 lb. Because it is a cross, siblings can finish several pounds apart.",
  poodle:
    "Toy Poodles stand under 10 inches and usually weigh 4-6 lb; Miniature Poodles stand 10-15 inches and weigh 10-15 lb. Each puppy page states which size the puppy is and both parents' adult weights.",
};

/** Shedding/allergy question — only asked of breeds where buyers ask it. */
const shedding: Record<string, string> = {
  cavapoo:
    "Cavapoos are low-shedding, not hypoallergenic - no dog is. F1B Cavapoos (75% Poodle) usually shed least; F1s (50/50) vary even within one litter. Each puppy page lists the generation, and if allergies are the deciding factor we recommend meeting the puppy first.",
  poodle:
    "Poodles shed very little because the coat grows continuously and loose hair stays in it until brushed out. They are often tolerated by people with mild dog allergies, but no breed is truly hypoallergenic - allergens are in saliva and skin, not only hair.",
  "french-bulldog":
    "French Bulldogs shed moderately, more in spring and autumn, and are not suitable for most people with dog allergies. A weekly brush keeps it manageable.",
};

export type PriceRange = { minCents: number; maxCents: number; count: number };

const usd = (cents: number) =>
  `$${Math.round(cents / 100).toLocaleString("en-US")}`;

/**
 * `price` is the live range across the puppies currently listed. Answer
 * engines quote numbers; "contact us for pricing" earns no citation.
 */
export function faqsForBreed(
  program: BreedProgramMeta,
  price?: PriceRange | null,
): Faq[] {
  const { breed } = program;
  const { delivery } = KENNEL;
  const region = KENNEL.postal.addressRegion;
  const city = KENNEL.postal.addressLocality;
  const facts = businessFacts();

  return [
    {
      question: `How much does a ${breed} puppy cost?`,
      answer:
        (KENNEL.publishPrices && price && price.count > 0
          ? `Our ${breed} puppies currently range from ${usd(price.minCents)} to ${usd(price.maxCents)} across the ` +
            `${price.count} listed right now; each puppy's price depends on colour, coat, size and sex. `
          : `We send the exact price of each ${breed} puppy in the information pack you can request from its page, ` +
            `because price varies by colour, coat, size and sex within a litter. `) +
        `The fee always ` +
        `includes the full vet exam, vaccinations to date, deworming, microchip registration and our written health guarantees, ` +
        `and that nothing is added afterwards. ${ownershipCost[program.slug] ?? ""}`,
    },
    {
      question: `How big does a ${breed} get?`,
      answer: adultSize[program.slug] ?? `Size varies by line; each puppy page lists both parents' adult weights.`,
    },
    ...(shedding[program.slug]
      ? [
          {
            question: `Do ${breed}s shed? Are they hypoallergenic?`,
            answer: shedding[program.slug],
          },
        ]
      : []),
    {
      question: `Are your ${breed} parents health tested?`,
      answer:
        `Yes. Every parent in this program is tested for ${program.parentHealthTests.join(", ")} before any mating. ` +
        `Results are issued by the testing body - OFA and Embark - not by us, and we link to their public result pages so you can ` +
        `verify each one yourself rather than take our word for it.`,
    },
    {
      question: `What are the downsides of owning a ${breed}?`,
      answer:
        program.realityCheck
          .map((r) => `${r.title}: ${r.body}`)
          .join(" ") +
        ` We publish this before anyone pays a deposit because we would rather lose the sale than place a puppy in a home that was never told.`,
    },
    // Asked only once a real licence is on file: answering "yes" with the
    // scaffolded number would be the exact signal this FAQ warns buyers about.
    ...(facts.usdaLicence
      ? [
          {
            question: `Are you a licensed ${breed} breeder?`,
            answer:
              `Yes. We hold USDA Class A licence #${facts.usdaLicence}${facts.statePermit ? ` and ${facts.statePermit}` : ""}, and the USDA licence is searchable on their ` +
              `public register under that number. We are based in ${city}, ${region}, visits are by appointment, and we would rather you came.`,
          },
        ]
      : []),
    {
      question: `How do I know a ${breed} listing is not a scam?`,
      answer:
        `Check four things on any breeder, including us. First, can you see the parents on a live video call - a seller who will not ` +
        `show you the mother is the single biggest warning sign in this industry. Second, is there a verifiable licence number. Third, ` +
        `do the payment details come from the breeder's own domain, and can you confirm them by phone before you send anything: the ` +
        `Better Business Bureau reports that pet scams make up roughly a quarter of all online shopping fraud, and most end with a ` +
        `deposit sent to details nobody verified. Fourth, reverse-image-search the photos. Our payment details only ever come from an ` +
        `@${KENNEL.domain} address, and we will confirm them ${confirmByPhone()} before you pay.`,
    },
    {
      question: `Do you ship ${breed} puppies to my state?`,
      answer:
        `Yes - we deliver ${breed} puppies to all 50 states. Within about ${delivery.groundMaxMiles} miles of ${city}, ${region} ` +
        `a staff member drives the puppy to your door; further away, a flight nanny flies with the puppy in the cabin and hands ` +
        `over at your nearest major airport. You can also collect in person. We never ship puppies as air cargo. ` +
        `The delivery fee is quoted per puppy in the information pack.`,
    },
    {
      question: `What guarantee comes with a ${breed} puppy?`,
      answer:
        `Three. A 10-day health guarantee: have your own vet examine the puppy within ten days, and if they find any congenital problem ` +
        `you choose between a full refund or us covering treatment up to the purchase price. A 2-year genetic guarantee covering ` +
        `hereditary conditions diagnosed before the second birthday. And a lifetime take-back - if you ever cannot keep the dog, at any ` +
        `age and for any reason, they come back to us at no fee.`,
    },
  ];
}

/** schema.org FAQPage - the highest-yield structured format for AI answers. */
export function faqJsonLd(faqs: Faq[]) {
  return {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: faqs.map((f) => ({
      "@type": "Question",
      name: f.question,
      acceptedAnswer: { "@type": "Answer", text: f.answer },
    })),
  };
}
