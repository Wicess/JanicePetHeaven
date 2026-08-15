import { KENNEL } from "@/lib/kennel";
import type { BreedProgramMeta } from "@/lib/breed-programs";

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
  "golden-retriever":
    "Budget $1,900-$3,200 a year after purchase. Goldens are a high-cancer breed, so start insurance before the first vet visit rather than after - pre-existing conditions are excluded either way.",
  "labrador-retriever":
    "Budget $1,600-$2,600 a year after purchase. Larger dogs mean larger doses, larger beds and larger vet bills, and Labradors gain weight faster than almost any other breed.",
  "german-shepherd":
    "Budget $2,000-$3,400 a year after purchase, including training. For this breed training is not optional spending - an untrained German Shepherd is a genuinely difficult dog.",
};

export function faqsForBreed(program: BreedProgramMeta): Faq[] {
  const { breed } = program;
  const region = KENNEL.postal.addressRegion;
  const city = KENNEL.postal.addressLocality;

  return [
    {
      question: `How much does a ${breed} cost?`,
      answer:
        `We publish the exact price for each individual puppy in the information pack you can request from that puppy's page, ` +
        `because price varies by pick order, sex and colour within a litter. What we can tell you upfront is that the fee always ` +
        `includes the full vet exam, vaccinations to date, deworming, microchip registration and our written health guarantees, ` +
        `and that nothing is added afterwards. ${ownershipCost[program.slug] ?? ""}`,
    },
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
    {
      question: `Are you a licensed ${breed} breeder?`,
      answer:
        `Yes. We hold USDA Class A licence #${KENNEL.usdaLicence} and ${KENNEL.statePermit}, and the USDA licence is searchable on their ` +
        `public register under that number. We are based in ${city}, ${region}, visits are by appointment, and we would rather you came.`,
    },
    {
      question: `How do I know a ${breed} listing is not a scam?`,
      answer:
        `Check four things on any breeder, including us. First, can you see the parents on a live video call - a seller who will not ` +
        `show you the mother is the single biggest warning sign in this industry. Second, is there a verifiable licence number. Third, ` +
        `are payments taken by card or bank through the seller's own checkout: the Better Business Bureau reports that pet scams make up ` +
        `roughly a quarter of all online shopping fraud, and scammers ask for Zelle, Cash App, Venmo, gift cards, wire transfer or ` +
        `cryptocurrency precisely because those are irreversible. Fourth, reverse-image-search the photos. We will never ask for payment ` +
        `outside ${KENNEL.domain}.`,
    },
    {
      question: `Do you ship or deliver a ${breed}?`,
      answer:
        `We hand over in person at our home in ${city}, ${region} by default, and offer accompanied ground delivery to ` +
        `${KENNEL.serviceArea.join(", ")} for an additional fee quoted in the information pack. We do not ship puppies in aircraft cargo.`,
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
