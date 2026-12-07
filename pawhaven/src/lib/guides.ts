import { KENNEL, homeBase } from "@/lib/kennel";
import { confirmByPhone } from "@/lib/business-facts";
import { PAYMENT_METHODS_LINE } from "@/lib/payment-safety";
import { DEPOSIT_PERCENT, DEPOSIT_REFUND_DAYS } from "@/lib/pricing";

/**
 * Buyer guides — the site's answer engine.
 *
 * People (and the AI assistants answering for them) ask questions long before
 * they search a breeder's name: "how much does a Cavapoo cost", "F1 vs F1B",
 * "are Cavapoos hypoallergenic". Each guide answers one such question and is
 * built in the shape those engines lift:
 *
 * - `answer` is the direct answer in about 40–70 words. It renders first,
 *   right under the H1, because retrieval weights a page's opening heavily
 *   and featured snippets quote exactly this length.
 * - Comparisons are real tables, the most extractable format there is.
 * - Every guide ends with FAQs, emitted as FAQPage schema.
 *
 * Kept in code rather than the BlogPost table so the content is reviewed and
 * versioned like the rest of the site, and never depends on a database write.
 * General facts are phrased as general facts; anything about our own program
 * reads from KENNEL so it cannot drift from the rest of the site.
 */

export type GuideBlock =
  | { type: "p"; text: string }
  | { type: "ul"; items: string[] }
  | { type: "ol"; items: string[] }
  | { type: "table"; caption?: string; head: string[]; rows: string[][] }
  | { type: "callout"; text: string };

export interface GuideSection {
  heading: string;
  blocks: GuideBlock[];
}

export interface Guide {
  slug: string;
  /** The question, exactly as people ask it. Used as the H1. */
  question: string;
  /** <title> — under ~60 characters. */
  metaTitle: string;
  /** Meta description — under ~155 characters. */
  description: string;
  /** Direct answer, first thing on the page. */
  answer: string;
  /** Breed slugs this guide belongs to, for cross-linking from breed hubs. */
  breeds: string[];
  category: "Costs" | "Breed comparisons" | "Health" | "Buying safely" | "Delivery" | "New owners";
  /** ISO date the content was last reviewed. */
  updated: string;
  sections: GuideSection[];
  faqs: { q: string; a: string }[];
  /** Other guide slugs to suggest next. */
  related: string[];
}

const UPDATED = "2026-10-17";
/** Guides reworked from the 2026-11-04 keyword research. */
const REVISED = "2026-11-04";
/** The Dachshund program, added 2026-12-04. */
const DACHSHUND = "2026-12-04";

export const GUIDES: Guide[] = [
  // ─────────────────────────────────────────────────────────────── Costs
  {
    slug: "how-much-does-a-cavapoo-cost",
    question: "How much does a Cavapoo cost?",
    metaTitle: "How Much Does a Cavapoo Cost? Puppy Price & Yearly Costs",
    description:
      "What a Cavapoo puppy costs from a health-testing breeder, what drives the price, and the real yearly cost of owning one.",
    answer:
      "A Cavapoo puppy from a breeder who health tests both parents typically costs $2,000–$5,000 in the US. Toy size, F1B generation and in-demand colours such as red or merle sit at the top of that range. Expect to spend a further $1,500–$2,600 a year on grooming, food, insurance and vet care.",
    breeds: ["cavapoo"],
    category: "Costs",
    updated: UPDATED,
    sections: [
      {
        heading: "What changes a Cavapoo's price",
        blocks: [
          {
            type: "table",
            head: ["Factor", "Effect on price", "Why"],
            rows: [
              ["Health testing of parents", "Higher", "Echocardiograms, eye exams and DNA panels on every parent cost the breeder hundreds of dollars per dog, every year."],
              ["Size (toy vs mini)", "Toy costs more", "Toy Cavapoos come from Toy Poodle parents, which have smaller litters."],
              ["Generation (F1 vs F1B)", "F1B often more", "F1B puppies are more consistently low-shedding, so demand is higher."],
              ["Colour", "Red, merle, parti cost more", "Pure demand — colour has no effect on health or temperament."],
              ["What's included", "Varies", "Vaccinations, microchip, vet exam and a written guarantee should be in the price, not extras."],
            ],
          },
        ],
      },
      {
        heading: "Why a very cheap Cavapoo is a warning sign",
        blocks: [
          {
            type: "p",
            text: "A Cavapoo listed well under $1,000 almost always means the parents were not health tested, or that the puppy does not exist. The Cavalier side carries mitral valve disease, and testing for it alone costs more than most bargain listings charge. Pet scams are among the most reported online purchase scams in the US, and an unusually low price is their most common hook.",
          },
        ],
      },
      {
        heading: "The yearly cost of owning a Cavapoo",
        blocks: [
          {
            type: "table",
            head: ["Expense", "Typical yearly cost"],
            rows: [
              ["Professional grooming (every 6–8 weeks)", "$500–$900"],
              ["Food and treats", "$300–$500"],
              ["Pet insurance", "$400–$700"],
              ["Routine vet care and preventives", "$300–$500"],
              ["Total", "$1,500–$2,600"],
            ],
          },
          {
            type: "callout",
            text: "Grooming is the line most new owners underestimate. A Cavapoo coat that is not clipped regularly mats down to the skin.",
          },
        ],
      },
    ],
    faqs: [
      { q: "Why are Cavapoos so expensive?", a: "Demand is high, litters are small, and responsible breeders pay for heart, eye, knee and DNA testing on both parents every year. A good price reflects those costs plus vet care before the puppy leaves." },
      { q: "Are toy Cavapoos more expensive than mini Cavapoos?", a: "Usually, yes. Toy Cavapoos come from Toy Poodle parents, whose litters are smaller, so there are fewer puppies to go round." },
      { q: "How much is a Cavapoo per month to keep?", a: "Roughly $125–$215 a month once grooming, food, insurance and routine vet care are averaged over the year." },
    ],
    related: ["f1-vs-f1b-cavapoo", "are-cavapoos-hypoallergenic", "how-to-avoid-puppy-scams"],
  },
  {
    slug: "how-much-does-a-french-bulldog-cost",
    question: "How much does a French Bulldog cost?",
    metaTitle: "How Much Does a French Bulldog Cost? Price & Upkeep",
    description:
      "French Bulldog puppy prices in the US, why rare colours and fluffy coats cost more, and what a Frenchie costs to keep every year.",
    answer:
      "A French Bulldog puppy from a health-testing breeder usually costs $3,500–$8,000 in the US. Standard fawn, brindle and cream sit at the lower end; rare colours such as lilac and merle, and fluffy coats, can pass $10,000. Budget a further $1,800–$3,000 a year, plus a realistic chance of airway surgery.",
    breeds: ["french-bulldog"],
    category: "Costs",
    updated: UPDATED,
    sections: [
      {
        heading: "Why French Bulldogs cost more than most breeds",
        blocks: [
          { type: "p", text: "French Bulldogs rarely breed or give birth naturally. Most litters are conceived by artificial insemination and delivered by caesarean section, and litters average only three or four puppies. Those vet costs, plus breathing (BOAS), spine and heart testing of both parents, set the floor on a responsible breeder's price." },
        ],
      },
      {
        heading: "Price by colour and coat",
        blocks: [
          {
            type: "table",
            head: ["Type", "Typical price range", "Notes"],
            rows: [
              ["Fawn, brindle, cream, pied", "$3,500–$5,500", "Colours accepted by the AKC breed standard."],
              ["Blue, chocolate, lilac, isabella", "$5,000–$8,000", "Diluted colours; demand-driven pricing."],
              ["Merle", "$6,000–$10,000+", "Merle-to-merle breedings carry serious health risks; ask how the litter was bred."],
              ["Fluffy (long coat)", "$8,000–$15,000+", "A recessive long-hair gene; not accepted by the AKC standard."],
            ],
          },
          { type: "callout", text: "Colour does not change health or temperament. A breeder who charges more for colour but cannot show you breathing and spine results has the priorities backwards." },
        ],
      },
      {
        heading: "The yearly cost of a French Bulldog",
        blocks: [
          {
            type: "ul",
            items: [
              "Pet insurance: $90–$160 a month — among the highest of any breed.",
              "Food, skin-fold care and allergy management: $500–$900 a year.",
              "Around 1 in 4 French Bulldogs need soft-palate or nostril surgery, typically $2,000–$5,500.",
            ],
          },
        ],
      },
    ],
    faqs: [
      { q: "Why are fluffy French Bulldogs so expensive?", a: "The long coat comes from a recessive gene both parents must carry, so fluffy puppies are rare. The price is set by scarcity, not by any health benefit." },
      { q: "Is a $1,500 French Bulldog a scam?", a: "Very often. Few responsible breeders can cover artificial insemination, a caesarean birth and parent health testing at that price. Insist on a live video call with the puppy and its mother before paying anything." },
      { q: "Is pet insurance worth it for a French Bulldog?", a: "For this breed, usually yes. Airway, spine, skin and eye problems are common and expensive, and insurers exclude anything diagnosed before the policy starts — so insure from the first day." },
    ],
    related: ["french-bulldog-breathing-problems-boas", "fluffy-french-bulldog", "how-to-avoid-puppy-scams"],
  },
  {
    slug: "how-much-does-a-poodle-puppy-cost",
    question: "How much does a Toy or Miniature Poodle puppy cost?",
    metaTitle: "How Much Does a Toy or Mini Poodle Puppy Cost?",
    description:
      "Toy and Miniature Poodle puppy prices from health-testing breeders, what drives them, and the yearly cost of keeping a small Poodle.",
    answer:
      "A Toy or Miniature Poodle puppy from a breeder who health tests both parents typically costs $2,000–$5,000 in the US. Toy Poodles and rarer colours such as red, apricot and parti cost more. Plan on $1,400–$2,400 a year to keep one, most of it grooming and dental care — over a lifespan that often reaches 15 years or more.",
    breeds: ["poodle"],
    category: "Costs",
    updated: UPDATED,
    sections: [
      {
        heading: "What drives a Poodle's price",
        blocks: [
          {
            type: "table",
            head: ["Factor", "Effect on price"],
            rows: [
              ["Toy vs Miniature", "Toys usually cost more — smaller litters and more delicate births."],
              ["Colour", "Red, apricot and parti are in demand; black, white and cream are usually lower."],
              ["Parent health testing", "Eye exams, patella, hip and Legg-Calvé-Perthes screening and PRA DNA testing all add cost — and value."],
              ["Registration", "AKC-registered parents with verifiable pedigrees add to the price."],
            ],
          },
        ],
      },
      {
        heading: "Lifetime cost",
        blocks: [
          { type: "p", text: "A small Poodle's coat grows continuously, so a professional clip every 4–6 weeks ($65–$110 each) is the largest recurring cost. Dental care comes next: small Poodles crowd their teeth and often need a professional cleaning every year or two. Over a 15-year life, the cost of ownership is usually several times the purchase price." },
        ],
      },
    ],
    faqs: [
      { q: "Are Toy Poodles more expensive than Miniature Poodles?", a: "Usually, yes. Toy Poodle litters are smaller and births are more often assisted, so there are fewer puppies to go round." },
      { q: "Do Poodles cost a lot to groom?", a: "Yes, relative to most breeds. Expect $65–$110 every 4–6 weeks for a professional clip, plus brushing at home several times a week." },
    ],
    related: ["toy-vs-miniature-poodle", "cavapoo-vs-poodle", "what-health-tests-should-puppy-parents-have"],
  },

  // ─────────────────────────────────────────────────── Breed comparisons
  {
    slug: "french-bulldog-vs-cavapoo-vs-poodle",
    question: "French Bulldog vs Cavapoo vs Poodle: which should you choose?",
    metaTitle: "French Bulldog vs Cavapoo vs Poodle: How to Choose",
    description:
      "French Bulldog, Cavapoo or Poodle? Compare size, shedding, allergies, temperament, health, grooming and lifespan to pick the right small breed.",
    answer:
      "Choose a Poodle for the lowest shedding, the sharpest mind and the longest life; a Cavapoo for the softest, most easy-going lap companion; and a French Bulldog for the quietest, lowest-energy dog that is happiest in an apartment. Only the Poodle and Cavapoo suit allergy sufferers, and a Frenchie needs air conditioning in summer.",
    breeds: ["french-bulldog", "cavapoo", "poodle"],
    category: "Breed comparisons",
    updated: "2026-11-11",
    sections: [
      {
        heading: "French Bulldog vs Cavapoo vs Poodle at a glance",
        blocks: [
          {
            type: "table",
            head: ["", "French Bulldog", "Cavapoo", "Toy / Miniature Poodle"],
            rows: [
              ["What it is", "Purebred brachycephalic (flat-faced) breed", "Cavalier King Charles Spaniel × Poodle cross", "Purebred Poodle"],
              ["Adult weight", "16–28 lb", "8–25 lb (varies by generation)", "Toy 4–6 lb · Mini 10–15 lb"],
              ["Coat & shedding", "Short, smooth; sheds year-round", "Wavy to curly; low (F1B lowest), varies in F1s", "Curly; very low and predictable"],
              ["Best for allergies", "Not suited to most allergy sufferers", "Good (F1B best), but varies", "Best of the three"],
              ["Temperament", "Calm, affectionate, comical", "Gentle, affectionate, people-focused", "Clever, lively, very trainable"],
              ["Energy & exercise", "Low; short walks", "Moderate", "Moderate to high"],
              ["Grooming", "Weekly brush; clean the face folds", "Professional groom every 6–8 weeks", "Professional clip every 4–6 weeks"],
              ["Climate tolerance", "Poor; needs air conditioning in heat", "Good", "Good"],
              ["Apartment living", "Excellent — the quietest of the three", "Good; dislikes being left alone", "Good"],
              ["With young children", "Sturdy and patient", "Sturdy in Mini size; Toy is fragile", "Sturdy in Mini size; Toy is fragile"],
              ["Trainability", "Moderate; can be stubborn", "Easy but easily distracted", "Among the most trainable of all breeds"],
              ["Typical lifespan", "10–12 years", "12–15 years", "14–17 years"],
              ["Main health watch-outs", "Breathing (BOAS), spine, skin folds, eyes, heat", "Heart (mitral valve), eyes, knees", "Knees, eyes (PRA), hips, teeth"],
            ],
          },
        ],
      },
      {
        heading: "Which is best for allergies?",
        blocks: [
          { type: "p", text: "A Poodle is the best choice, then an F1B Cavapoo, then an F1 Cavapoo. The Poodle's low-shedding coat is the most consistent; a Cavapoo's depends on which genes it inherits, and F1 litters vary most. A French Bulldog sheds and does not suit most people with dog allergies. No breed is truly hypoallergenic, so meet the puppy before deciding if allergies are the deciding factor." },
        ],
      },
      {
        heading: "Which is best for a first-time owner?",
        blocks: [
          { type: "p", text: "A Cavapoo or a Miniature Poodle: both are eager to please, quick to learn and forgiving of beginner mistakes. A French Bulldog is also easy-going and low-exercise, but needs more care around heat, breathing and weight. Whichever you pick, budget time for training, and for the Cavapoo and Poodle, regular professional grooming." },
        ],
      },
      {
        heading: "Which is best for an apartment?",
        blocks: [
          { type: "p", text: "A French Bulldog is the quietest and needs the least exercise, which makes it the easiest of the three in a small space. Cavapoos and Toy or Miniature Poodles also suit apartments well. All three need daily walks rather than a yard, and a Frenchie needs air conditioning in summer." },
        ],
      },
      {
        heading: "Which copes best with heat?",
        blocks: [
          { type: "p", text: "A Cavapoo or a Poodle copes with heat far better than a French Bulldog. Flat-faced breeds overheat easily: a Royal Veterinary College study found French Bulldogs had about six times the heatstroke risk of Labradors. A Frenchie can live in a hot state, but only with air conditioning and walks in the cool hours." },
        ],
      },
      {
        heading: "Which lives the longest?",
        blocks: [
          { type: "p", text: "Toy and Miniature Poodles, which typically live 14–17 years. Cavapoos usually live 12–15 years, and French Bulldogs 10–12. Within any breed, lifespan depends heavily on the parents' health testing, keeping the dog lean, and good dental care." },
          { type: "callout", text: "Still deciding? Pick by the factor that matters most to your home — allergies, climate, activity level or lifespan — rather than looks alone. Every puppy we raise lists its breed, generation and the parents' health results so you can compare like for like." },
        ],
      },
    ],
    faqs: [
      { q: "Is a French Bulldog, Cavapoo or Poodle best for allergies?", a: "A Poodle, then an F1B Cavapoo. Poodles shed the least and most consistently; F1B Cavapoos are about 75% Poodle. French Bulldogs shed and are not suited to most allergy sufferers. No dog is fully hypoallergenic, so meet it first." },
      { q: "Which of the three is the calmest, lowest-energy dog?", a: "The French Bulldog. It needs the least exercise and is the quietest indoors, which is why it suits apartments. It still needs short daily walks and, because it is flat-faced, air conditioning in hot weather." },
      { q: "Which is the easiest to train?", a: "The Poodle, which ranks among the most trainable of all breeds. Cavapoos are eager to please but more easily distracted, and French Bulldogs can be a little stubborn, though all three train well with patience and rewards." },
      { q: "Which is the healthiest of the three?", a: "Small Poodles and Cavapoos generally face fewer breed-wide problems than French Bulldogs, whose flat face brings breathing (BOAS), heat and spine risks. In every breed, health depends most on whether the specific parents were health-tested." },
    ],
    related: ["cavapoo-vs-poodle", "french-bulldog-breathing-problems-boas", "are-cavapoos-hypoallergenic", "how-much-does-a-french-bulldog-cost"],
  },
  {
    slug: "cavapoo-vs-poodle",
    question: "Cavapoo vs Poodle: which is right for you?",
    metaTitle: "Cavapoo vs Poodle: Size, Temperament, Shedding & Cost",
    description:
      "Cavapoo or Toy/Mini Poodle? A side-by-side comparison of size, temperament, shedding, health, grooming and cost to help you choose.",
    answer:
      "Choose a Cavapoo if you want a softer, more relaxed companion that is happiest on your lap. Choose a Toy or Miniature Poodle if you want a sharper, more athletic dog that thrives on training, sheds the least, and often lives longer. Both need regular professional grooming.",
    breeds: ["cavapoo", "poodle"],
    category: "Breed comparisons",
    updated: UPDATED,
    sections: [
      {
        heading: "Cavapoo vs Poodle at a glance",
        blocks: [
          {
            type: "table",
            head: ["", "Cavapoo", "Toy / Miniature Poodle"],
            rows: [
              ["What it is", "Cavalier King Charles Spaniel × Poodle cross", "Purebred Poodle"],
              ["Adult weight", "8–25 lb (varies by generation)", "Toy 4–6 lb · Mini 10–15 lb"],
              ["Temperament", "Gentle, affectionate, people-focused", "Clever, lively, very trainable"],
              ["Energy", "Moderate", "Moderate to high"],
              ["Shedding", "Low (F1B lowest); varies in F1s", "Very low and predictable"],
              ["Grooming", "Professional groom every 6–8 weeks", "Professional clip every 4–6 weeks"],
              ["Typical lifespan", "12–15 years", "14–17 years"],
              ["Main health watch-outs", "Heart (mitral valve disease), eyes, knees", "Knees, eyes (PRA), hips, teeth"],
              ["Being left alone", "Struggles; prone to separation anxiety", "Copes better with training"],
            ],
          },
        ],
      },
      {
        heading: "Which suits a family with young children?",
        blocks: [
          { type: "p", text: "A Cavapoo or a Miniature Poodle. Toy Poodles under about 6 lb can be injured by a fall or an over-enthusiastic toddler, so with children under six a sturdier dog is the safer choice." },
        ],
      },
      {
        heading: "Which is better for allergies?",
        blocks: [
          { type: "p", text: "The Poodle, because its low-shedding coat is consistent. A Cavapoo's coat depends on which genes it inherits, and F1 Cavapoos in particular vary even within a litter. No breed is truly hypoallergenic, so meet the dog before committing if allergies are the deciding factor." },
        ],
      },
    ],
    faqs: [
      { q: "Is a Cavapoo or a Poodle easier to train?", a: "The Poodle. Poodles consistently rank among the most trainable breeds. Cavapoos are eager to please but more easily distracted, and the Cavalier side can make them slower to house-train." },
      { q: "Do Cavapoos or Poodles live longer?", a: "Small Poodles usually do, often reaching 14–17 years. Cavapoos commonly live 12–15 years, with heart disease from the Cavalier side the main risk." },
    ],
    related: ["french-bulldog-vs-cavapoo-vs-poodle", "f1-vs-f1b-cavapoo", "toy-vs-miniature-poodle"],
  },
  {
    slug: "f1-vs-f1b-cavapoo",
    question: "F1 vs F1B Cavapoo: what's the difference?",
    metaTitle: "F1 vs F1B Cavapoo: Shedding, Coat & Which to Choose",
    description:
      "F1, F1B and F2 Cavapoos explained: what each generation means, how it changes shedding and coat, and which to choose for allergies.",
    answer:
      "An F1 Cavapoo is a first-generation cross — one Cavalier King Charles Spaniel parent and one Poodle parent, so roughly 50% of each. An F1B is an F1 Cavapoo bred back to a Poodle, making it about 75% Poodle. F1Bs usually have curlier, lower-shedding coats; F1s vary more, even within one litter.",
    breeds: ["cavapoo"],
    category: "Breed comparisons",
    updated: UPDATED,
    sections: [
      {
        heading: "Cavapoo generations explained",
        blocks: [
          {
            type: "table",
            head: ["Generation", "Parents", "Approx. Poodle share", "Coat"],
            rows: [
              ["F1", "Cavalier × Poodle", "50%", "Wavy to curly; shedding varies from low to moderate"],
              ["F1B", "F1 Cavapoo × Poodle", "75%", "Usually curly; the most reliably low-shedding"],
              ["F2", "F1 Cavapoo × F1 Cavapoo", "50%", "The least predictable; coat ranges from flat to curly"],
              ["Multigen", "Cavapoo × Cavapoo over several generations", "Varies", "More consistent if the breeder selects for coat"],
            ],
          },
        ],
      },
      {
        heading: "Which generation should you choose?",
        blocks: [
          {
            type: "ul",
            items: [
              "For allergies or minimal shedding: F1B.",
              "For the most Cavalier-like temperament and look: F1.",
              "For predictability in general: avoid F2 unless the breeder can show you the coats of previous F2 litters.",
            ],
          },
          { type: "callout", text: "Generation is listed on every Cavapoo we offer. If a breeder can't tell you a puppy's generation, they likely can't tell you the parents' health results either." },
        ],
      },
    ],
    faqs: [
      { q: "Do F1B Cavapoos shed?", a: "Very little, usually. With about 75% Poodle ancestry most F1Bs inherit the curly, low-shedding coat — though no dog is completely shed-free." },
      { q: "Is an F1 or F1B Cavapoo healthier?", a: "Neither generation is inherently healthier. Health depends on whether the specific parents were tested — above all the Cavalier parent's heart." },
    ],
    related: ["are-cavapoos-hypoallergenic", "cavapoo-vs-poodle", "how-much-does-a-cavapoo-cost"],
  },
  {
    slug: "toy-vs-miniature-poodle",
    question: "Toy vs Miniature Poodle: what's the difference?",
    metaTitle: "Toy vs Miniature Poodle: Size, Temperament & Which to Pick",
    description:
      "Toy and Miniature Poodles compared: official height, adult weight, temperament, health and which suits families, apartments and first-time owners.",
    answer:
      "Size is the difference. Under the AKC standard a Toy Poodle stands 10 inches or less at the shoulder and usually weighs 4–6 lb; a Miniature stands over 10 and up to 15 inches and usually weighs 10–15 lb. Both have the same intelligence and coat, but Miniatures are sturdier around children.",
    breeds: ["poodle"],
    category: "Breed comparisons",
    updated: UPDATED,
    sections: [
      {
        heading: "Toy vs Miniature Poodle at a glance",
        blocks: [
          {
            type: "table",
            head: ["", "Toy Poodle", "Miniature Poodle"],
            rows: [
              ["Height (AKC)", "10 in or under", "Over 10 in, up to 15 in"],
              ["Typical weight", "4–6 lb", "10–15 lb"],
              ["Sturdiness", "Delicate; can be hurt by falls", "Robust enough for active families"],
              ["Best with", "Adults, older children, apartments", "Families, active owners"],
              ["Lifespan", "14–17 years", "14–17 years"],
              ["Common health checks", "Patella, eyes, Legg-Calvé-Perthes, teeth", "Patella, eyes, hips"],
            ],
          },
        ],
      },
      {
        heading: "Which should you choose?",
        blocks: [
          { type: "p", text: "Pick a Miniature if you have children under six, want a hiking or running companion, or have never owned a very small dog. Pick a Toy if you want a dog that travels easily in the cabin, live in a small apartment, and can make sure no one steps on or drops it." },
        ],
      },
    ],
    faqs: [
      { q: "Is a Toy Poodle the same as a teacup Poodle?", a: "No. 'Teacup' is a marketing term, not a recognised size. Breeding for extremely small size raises the risk of low blood sugar, fragile bones and liver problems — treat it as a red flag." },
      { q: "Do Toy and Miniature Poodles have the same temperament?", a: "Largely, yes. Both are intelligent, alert and eager to learn. Toys can be more sensitive and more prone to barking if under-exercised mentally." },
    ],
    related: ["how-much-does-a-poodle-puppy-cost", "cavapoo-vs-poodle", "what-health-tests-should-puppy-parents-have"],
  },

  // ─────────────────────────────────────────────────────────────── Health
  {
    slug: "are-cavapoos-hypoallergenic",
    question: "Are Cavapoos hypoallergenic?",
    metaTitle: "Are Cavapoos Hypoallergenic? Shedding & Allergies Explained",
    description:
      "Do Cavapoos shed, and are they safe for people with dog allergies? What 'hypoallergenic' really means and how to choose the right Cavapoo.",
    answer:
      "No dog is truly hypoallergenic, Cavapoos included. Dog allergens come mainly from saliva and skin, not hair. Cavapoos shed less than most breeds, so less allergen ends up around the house, and F1B Cavapoos (about 75% Poodle) usually shed least. Many people with mild allergies cope well, but meet the puppy before you commit.",
    breeds: ["cavapoo", "poodle"],
    category: "Health",
    updated: UPDATED,
    sections: [
      {
        heading: "What 'hypoallergenic' actually means",
        blocks: [
          { type: "p", text: "The main dog allergen, Can f 1, is produced in saliva and skin glands. Research comparing homes with so-called hypoallergenic breeds and other breeds has found no consistent difference in airborne allergen levels. What a low-shedding coat does do is hold loose hair and dander until it is brushed out, rather than spreading it around the house." },
        ],
      },
      {
        heading: "How to choose a Cavapoo if you have allergies",
        blocks: [
          {
            type: "ol",
            items: [
              "Choose an F1B or a multigeneration Cavapoo with a curly coat.",
              "Spend an hour with the puppy, or an adult from the same parents, before reserving.",
              "Keep the dog out of the bedroom and wash bedding weekly.",
              "Groom regularly — a matted coat traps dander against the skin.",
              "Talk to an allergist if your allergy is more than mild.",
            ],
          },
        ],
      },
    ],
    faqs: [
      { q: "Do Cavapoos shed?", a: "A little. Most Cavapoos are low-shedding, F1Bs especially, but shedding varies with each puppy's coat type." },
      { q: "Which dog is best for allergies, a Cavapoo or a Poodle?", a: "A Poodle, because its low-shedding coat is consistent. A Cavapoo's coat depends on which genes it inherits." },
    ],
    related: ["f1-vs-f1b-cavapoo", "cavapoo-vs-poodle", "how-much-does-a-cavapoo-cost"],
  },
  {
    slug: "french-bulldog-breathing-problems-boas",
    question: "Do French Bulldogs have breathing problems?",
    metaTitle: "French Bulldog Breathing Problems (BOAS) & How to Choose",
    description:
      "Why French Bulldogs struggle to breathe, what BOAS grading is, the warning signs, and how to choose a puppy with the best chance of healthy airways.",
    answer:
      "Many do. French Bulldogs are brachycephalic (short-nosed), which can cause brachycephalic obstructive airway syndrome (BOAS): narrow nostrils, an overlong soft palate and a narrow windpipe. Choose a puppy whose parents have been BOAS-graded with good results, look for open nostrils, and keep any Frenchie cool, lean and away from strenuous exercise.",
    breeds: ["french-bulldog"],
    category: "Health",
    updated: UPDATED,
    sections: [
      {
        heading: "What BOAS grading is",
        blocks: [
          { type: "p", text: "The Respiratory Function Grading Scheme, developed at the University of Cambridge, assesses a dog's breathing before and after a short exercise test and gives a grade from 0 (unaffected) to 3 (severely affected). Breeding from grade 0 and 1 parents is the most effective way to reduce BOAS in puppies." },
          {
            type: "table",
            head: ["Grade", "Meaning"],
            rows: [
              ["0", "No signs of airway obstruction"],
              ["1", "Mild signs; no impact on exercise"],
              ["2", "Moderate signs; affected by exercise — breeding not advised"],
              ["3", "Severe signs; veterinary treatment likely needed"],
            ],
          },
        ],
      },
      {
        heading: "Warning signs of BOAS",
        blocks: [
          {
            type: "ul",
            items: [
              "Loud snoring or snorting while awake",
              "Struggling or stopping during short walks",
              "Gagging, regurgitating or difficulty swallowing",
              "Collapsing or blue gums in heat or after exercise — an emergency",
            ],
          },
        ],
      },
      {
        heading: "Living with a French Bulldog safely",
        blocks: [
          { type: "p", text: "Keep a Frenchie lean, use a harness rather than a collar, walk in the cool of the day, and keep the house air-conditioned in summer. French Bulldogs must never travel as air cargo — they should travel by road or in the cabin." },
        ],
      },
    ],
    faqs: [
      { q: "Can BOAS be fixed with surgery?", a: "Often improved, yes. Widening the nostrils and shortening the soft palate helps many dogs; surgery typically costs $2,000–$5,500 and works best when done young." },
      { q: "Do fluffy French Bulldogs breathe better?", a: "No. Coat length has no effect on airway shape. Choose by the parents' BOAS grades, not by coat." },
    ],
    related: ["how-much-does-a-french-bulldog-cost", "fluffy-french-bulldog", "what-health-tests-should-puppy-parents-have"],
  },
  {
    slug: "fluffy-french-bulldog",
    question: "What is a fluffy French Bulldog?",
    metaTitle: "What Is a Fluffy French Bulldog? Genetics, Care & Price",
    description:
      "Fluffy (long-haired) French Bulldogs explained: the gene behind the coat, how they differ from standard Frenchies, grooming, health and price.",
    answer:
      "A fluffy French Bulldog is a Frenchie with a longer, softer coat caused by a recessive long-hair gene (LH, the FGF5 gene). A puppy needs a copy from both parents to be fluffy. Apart from the coat they are ordinary French Bulldogs — same size, temperament and health risks — but they are rarer, so they cost more.",
    breeds: ["french-bulldog"],
    category: "Health",
    updated: UPDATED,
    sections: [
      {
        heading: "Fluffy vs standard French Bulldog",
        blocks: [
          {
            type: "table",
            head: ["", "Standard Frenchie", "Fluffy Frenchie"],
            rows: [
              ["Coat", "Short, smooth", "Medium length, soft, feathered ears"],
              ["Genetics", "No long-hair requirement", "Two copies of the recessive long-hair (LH) gene"],
              ["Size and build", "Same", "Same"],
              ["Breathing and health risks", "Same", "Same"],
              ["AKC standard", "Accepted", "Not accepted (the standard calls for a short coat)"],
              ["Grooming", "Weekly brush", "Brushing several times a week"],
            ],
          },
        ],
      },
      {
        heading: "Are fluffy French Bulldogs healthy?",
        blocks: [
          { type: "p", text: "The long-hair gene itself is not linked to disease. What matters is the same as for any Frenchie: the parents' BOAS grades, spine and heart results, and a DNA panel. A breeder selling on coat alone, without those results, is selling the wrong thing." },
        ],
      },
    ],
    faqs: [
      { q: "Do fluffy French Bulldogs shed more?", a: "They shed a similar amount but the hairs are longer and more visible, and the coat needs brushing several times a week to avoid tangles." },
      { q: "Can two standard French Bulldogs have a fluffy puppy?", a: "Yes, if both parents carry one copy of the long-hair gene. A DNA test on the parents shows whether they are carriers." },
    ],
    related: ["how-much-does-a-french-bulldog-cost", "french-bulldog-breathing-problems-boas"],
  },
  // ─────────────────────────────────────────── Colours (2026-11-04 keyword map)
  {
    slug: "french-bulldog-colors",
    question: "What colours do French Bulldogs come in?",
    metaTitle: "French Bulldog Colors: Isabella, Platinum, Lilac & Merle",
    description:
      "What each Frenchie colour is, how it looks as an adult, what it costs, the health questions to ask, and which colours the AKC standard accepts.",
    answer:
      "The AKC French Bulldog standard accepts brindle, fawn, white, cream and combinations of them. Blue, lilac, Isabella, platinum, chocolate, black and tan and merle are all outside the standard. They are not a different breed, but they are rarer, cost more, and some carry health questions you should ask about before you buy.",
    breeds: ["french-bulldog"],
    category: "Breed comparisons",
    updated: REVISED,
    sections: [
      {
        heading: "Every French Bulldog colour, explained",
        blocks: [
          {
            type: "table",
            head: ["Colour", "What it is", "AKC standard"],
            rows: [
              ["Cream", "A pale, even coat with a dark nose", "Accepted"],
              ["Fawn and brindle", "Tan to red-brown, with or without dark striping", "Accepted"],
              ["Blue fawn", "Fawn with a blue-grey mask and nose (the dilute gene)", "Not accepted"],
              ["Lilac", "Dilute plus chocolate: a soft grey-lilac with light eyes", "Not accepted"],
              ["Isabella", "The palest lilac, from dilute plus both chocolate genes; a silvery-champagne shade", "Not accepted"],
              ["Platinum", "Cream over a lilac or Isabella base: near-white with a pale nose", "Not accepted"],
              ["Lilac and tan, black and tan", "A solid colour with tan points on the face, chest and legs", "Not accepted"],
              ["Chocolate brindle", "Brindle striping on a chocolate base", "Not accepted"],
              ["Merle (blue merle)", "Patches of colour over a lighter base, often with blue eyes", "Not accepted"],
            ],
          },
        ],
      },
      {
        heading: "What is an Isabella French Bulldog?",
        blocks: [
          {
            type: "p",
            text: "Isabella is a lilac French Bulldog at its palest. The puppy inherits two copies of the dilute (blue) gene and two copies of each of the two chocolate genes, which together lighten the coat to a silvery, champagne-grey with light eyes and a pale nose. A DNA colour test on the parents is the only way to know a puppy is truly Isabella rather than lilac.",
          },
        ],
      },
      {
        heading: "Platinum vs cream French Bulldog",
        blocks: [
          {
            type: "p",
            text: "Both look almost white, and the nose tells them apart. A cream Frenchie has a black nose and dark eyes, and cream is an accepted colour. A platinum Frenchie is cream on top of a lilac or Isabella base, so the nose, lips and paw pads are pale and the eyes are often lighter.",
          },
        ],
      },
      {
        heading: "Are black and tan French Bulldogs purebred?",
        blocks: [
          {
            type: "p",
            text: "Yes. Tan points come from a recessive gene that has always existed in the breed, so a black and tan, or lilac and tan, puppy can be fully purebred. The colour is simply not accepted in the show ring. A lilac and tan puppy keeps its tan points as an adult; the base colour can soften slightly as the adult coat comes in.",
          },
        ],
      },
      {
        heading: "Health questions to ask about colour",
        blocks: [
          {
            type: "ul",
            items: [
              "Dilute colours (blue fawn, lilac, Isabella, platinum) can be prone to colour dilution alopecia, a thinning, flaky coat. Not every dilute dog gets it; ask about the parents' skin and coat.",
              "Merle must never be bred to merle. A puppy with two merle genes has a high risk of blindness and deafness. Ask for both parents' DNA colour results.",
              "Merle can hide under a cream coat. A cream or platinum parent can carry merle unseen, which is another reason a DNA test matters.",
              "Colour says nothing about breathing. Ask for the parents' BOAS grades, spine and heart results whatever the colour.",
            ],
          },
          {
            type: "callout",
            text: "Every colour we have now is on our French Bulldog page, grouped by colour and coat, with each puppy's age and price.",
          },
        ],
      },
    ],
    faqs: [
      { q: "What is the rarest French Bulldog colour?", a: "Isabella, platinum and the merle shades are the least common, because they need recessive genes from both parents. Rare does not mean healthier or better: ask for the parents' health results first." },
      { q: "Why do rare French Bulldog colours cost more?", a: "Mostly supply: fewer parents carry the genes, so fewer puppies are born in those colours. Price by colour is a market effect, not a health one." },
      { q: "Do French Bulldog puppies change colour?", a: "A little. Coats often lighten or darken a shade as the adult coat comes in over the first year, and brindle striping can become more visible. The colour type does not change." },
      { q: "Can AKC register a lilac or merle French Bulldog?", a: "A purebred Frenchie can be registered whatever its colour, but non-standard colours cannot compete in conformation shows. Merle registrations need DNA parentage confirmation." },
    ],
    related: ["fluffy-french-bulldog", "how-much-does-a-french-bulldog-cost", "french-bulldog-breathing-problems-boas"],
  },
  {
    slug: "cavapoo-colors",
    question: "What colours do Cavapoos come in, and do they fade?",
    metaTitle: "Cavapoo Colors: Red, Ruby, Apricot, Blenheim & Tri",
    description:
      "Do red and apricot Cavapoos fade? How each colour changes from puppy to adult, what F1 and F1B mean for coat and colour, and how to choose.",
    answer:
      "Cavapoos come in the Cavalier's colours (Blenheim, ruby, tricolour) and the Poodle's (apricot, red, cream, black, white), plus parti and abstract patterns. Reds and apricots often lighten a shade or two as the adult coat comes in between about 6 and 18 months. The best guide to a puppy's adult colour is its parents' adult coats.",
    breeds: ["cavapoo"],
    category: "Breed comparisons",
    updated: REVISED,
    sections: [
      {
        heading: "Cavapoo colours and patterns",
        blocks: [
          {
            type: "table",
            head: ["Colour", "Where it comes from", "Puppy to adult"],
            rows: [
              ["Red and deep red", "Poodle", "Usually lightens a shade; deep reds hold best"],
              ["Ruby", "Cavalier (solid red)", "Can soften, like other reds"],
              ["Apricot", "Poodle", "Often softens toward cream"],
              ["Blenheim", "Cavalier (chestnut on white)", "Pattern stays; chestnut can lighten"],
              ["Tri-colour", "Cavalier (black, white and tan)", "Stays, tan may lighten"],
              ["Parti", "Mostly white with patches of colour", "Pattern stays"],
              ["Abstract", "Solid colour with small white markings", "Markings stay"],
              ["Cream, white", "Poodle", "Holds; shows tear staining"],
              ["Black", "Either parent", "Usually holds; some Poodle lines fade toward grey"],
            ],
          },
        ],
      },
      {
        heading: "Do red and apricot Cavapoos fade?",
        blocks: [
          {
            type: "p",
            text: "Often, yes, a little. A Cavapoo's puppy coat is replaced by the adult coat between roughly 6 and 18 months, and red and apricot coats commonly come in a shade or two lighter. How much depends on the Poodle parent's line: a parent that kept a deep red into adulthood is a better sign than any puppy photo. Ruby, the Cavalier's red, behaves the same way.",
          },
        ],
      },
      {
        heading: "F1 vs F1B: does generation change the colour?",
        blocks: [
          {
            type: "p",
            text: "Generation affects the coat more than the colour. An F1 Cavapoo is half Cavalier, half Poodle, and coats vary from wavy to curly. An F1B is three-quarters Poodle, so the coat is more often curly and low-shedding. The colour range is the same; an F1B is a little more likely to carry Poodle colour-fading genes.",
          },
          {
            type: "callout",
            text: "Every Cavapoo we have now is on our Cavapoo page, grouped by colour, size and generation.",
          },
        ],
      },
    ],
    faqs: [
      { q: "What is a ruby Cavapoo?", a: "A Cavapoo with the Cavalier's solid rich red coat and no white markings. Like other reds, it can soften slightly as the adult coat grows in." },
      { q: "What is a Blenheim Cavapoo?", a: "One with the Cavalier's Blenheim pattern: chestnut patches on a white coat, often with a chestnut spot on the top of the head." },
      { q: "What colour Cavapoo is most popular?", a: "Red and apricot are the most requested. Deep, even reds are the hardest to keep into adulthood, which is why breeders show the parents' adult coats." },
    ],
    related: ["f1-vs-f1b-cavapoo", "are-cavapoos-hypoallergenic", "how-much-does-a-cavapoo-cost"],
  },
  {
    slug: "poodle-colors",
    question: "What colours do Toy and Miniature Poodles come in?",
    metaTitle: "Poodle Colors: Red, Apricot, Café au Lait, Silver & Parti",
    description:
      "Red vs apricot, café au lait vs silver beige, are blue and parti Poodles rare, and how Poodle colours change from puppy to adult.",
    answer:
      "Poodles come in solid colours, including black, white, cream, apricot, red, brown, café au lait, silver, blue and silver beige, and in parti (white with patches). Several change a lot after birth: silver and blue puppies are born black and lighten over about two years, and café au lait and silver beige puppies are born brown.",
    breeds: ["poodle"],
    category: "Breed comparisons",
    updated: REVISED,
    sections: [
      {
        heading: "Poodle colours from puppy to adult",
        blocks: [
          {
            type: "table",
            head: ["Colour", "At birth", "As an adult"],
            rows: [
              ["Red", "Deep red", "Can lighten toward apricot"],
              ["Apricot", "Apricot", "Can lighten a shade"],
              ["Café au lait", "Brown", "A milky, light tan"],
              ["Silver beige", "Brown", "A silvery beige, by about two years"],
              ["Silver", "Black", "Clears to silver, usually by about two years"],
              ["Blue", "Black", "A slate blue-grey, slowly"],
              ["Black, jet black", "Black", "Usually holds"],
              ["Cream, white", "Cream or white", "Holds; shows tear staining"],
              ["Parti", "White with patches", "Pattern stays"],
            ],
          },
        ],
      },
      {
        heading: "Café au lait vs silver beige",
        blocks: [
          {
            type: "p",
            text: "Both are born brown. A café au lait lightens to a warm, milky tan and stays warm-toned. A silver beige carries the greying gene as well, so it clears to a cool, silvery beige, usually by about two years. The face and feet show which way a puppy is going first.",
          },
        ],
      },
      {
        heading: "Are blue and parti Poodles rare?",
        blocks: [
          {
            type: "p",
            text: "Blue is less common than black, white or apricot, and a true blue cannot be confirmed until the puppy coat has cleared, often after a year. Parti is a pattern, white with solid patches; AKC conformation judging does not accept it, and it has no bearing on health or temperament. Some breeders price parti higher; colour alone should never decide the price over the parents' health results.",
          },
          {
            type: "callout",
            text: "Every Poodle we have now is on our Poodle page, grouped by colour and by Miniature or Toy size.",
          },
        ],
      },
    ],
    faqs: [
      { q: "What is the difference between a red and an apricot Poodle?", a: "Depth of colour. Red is the darkest, richest shade of the same colour family; apricot is lighter. Reds can fade toward apricot with age, so look at the parents' adult coats." },
      { q: "Are parti Poodles more expensive?", a: "Often, at breeders who specialise in them, because buyers ask for them. A parti is not healthier or rarer in any meaningful way; the parents' health results matter more than the pattern." },
      { q: "Do silver Poodles start black?", a: "Yes. Silver Poodles are born black, and the face and feet start clearing within weeks. The body usually reaches its adult silver by about two years." },
    ],
    related: ["toy-vs-miniature-poodle", "how-much-does-a-poodle-puppy-cost", "cavapoo-vs-poodle"],
  },
  // ─────────────────────────────────────────────────────────── Dachshund
  {
    slug: "how-much-does-a-dachshund-cost",
    question: "How much does a Dachshund puppy cost?",
    metaTitle: "How Much Does a Dachshund Puppy Cost? Price & Upkeep",
    description:
      "Miniature and Standard Dachshund puppy prices in the US, what drives them, the red flags in a cheap listing, and what a Dachshund costs to keep each year.",
    answer:
      "A Dachshund puppy from a breeder who health tests both parents usually costs $1,500–$4,000 in the US. Miniatures, longhaired and wirehaired coats, and dapple or piebald patterns tend to cost more than a smooth red Standard. Budget $1,300–$2,200 a year to keep one, plus the real chance of a back problem costing $5,000 or more.",
    breeds: ["dachshund"],
    category: "Costs",
    updated: DACHSHUND,
    sections: [
      {
        heading: "What drives a Dachshund's price",
        blocks: [
          { type: "p", text: "Size, coat and pattern move the price more than anything else. Miniature litters are small, often three or four puppies, so Miniatures usually cost more than Standards. Longhaired and wirehaired coats are less common than smooth, and dapple and piebald patterns are in demand. None of those make a puppy healthier: the parents' eye, knee and DNA results are what you are really paying for." },
          {
            type: "table",
            head: ["Type", "Typical US price", "Notes"],
            rows: [
              ["Standard, smooth, solid or two-colour", "$1,500–$2,500", "Red, black and tan, chocolate and tan."],
              ["Miniature, smooth", "$2,000–$3,500", "Smaller litters; 11 lb and under as an adult."],
              ["Longhaired or wirehaired", "$2,000–$4,000", "Wirehaired lines are the least common."],
              ["Dapple, piebald, brindle", "$2,500–$4,500+", "Ask for both parents' colour DNA: dapple must never be bred to dapple."],
            ],
          },
          { type: "callout", text: "A Dachshund advertised for $400–$600 with no parent health results is the classic profile of a puppy-mill or scam listing. Insist on a live video call with the puppy and its mother before you pay anything." },
        ],
      },
      {
        heading: "The yearly cost of a Dachshund",
        blocks: [
          {
            type: "ul",
            items: [
              "Food, treats and routine vet care: $700–$1,100 a year for a dog this size.",
              "Pet insurance: roughly $35–$70 a month, more if you add back cover without a cap.",
              "Ramps for the sofa and bed, a supportive harness instead of a collar: around $100–$200 once.",
              "Grooming: little for a smooth; regular brushing for a longhair; hand-stripping two or three times a year for a wirehair ($60–$100 each).",
              "Dental cleaning under anaesthetic every year or two: $300–$800.",
            ],
          },
        ],
      },
      {
        heading: "The cost nobody puts in the ad: the back",
        blocks: [
          { type: "p", text: "About one Dachshund in five develops intervertebral disc disease in its lifetime. Mild cases are treated with strict crate rest and pain relief for several weeks. A disc that paralyses the back legs needs an MRI and spinal surgery, typically $5,000–$12,000 at a referral hospital, ideally within 24–48 hours. That is why pet insurance is worth starting before the first vet visit, when nothing can be excluded as pre-existing." },
        ],
      },
    ],
    faqs: [
      { q: "Are Miniature Dachshunds more expensive than Standards?", a: "Usually, yes. Miniature litters are smaller, so there are fewer puppies to go round, and demand for small dogs is high. Expect to pay several hundred dollars more for a Miniature from equally health-tested parents." },
      { q: "Why are dapple Dachshunds more expensive?", a: "Demand. Dapple is the Dachshund form of merle and buyers ask for it. It is not healthier; and a double dapple, bred from two dapple parents, carries a high risk of deafness and eye defects. Ask how the litter was bred." },
      { q: "Is pet insurance worth it for a Dachshund?", a: "For most owners, yes, because back surgery is common in the breed and expensive. Insure from day one: anything a vet notes before the policy starts can be excluded for life." },
    ],
    related: ["dachshund-ivdd-back-problems", "miniature-vs-standard-dachshund", "how-to-avoid-puppy-scams"],
  },
  {
    slug: "dachshund-ivdd-back-problems",
    question: "Do Dachshunds have back problems? IVDD explained",
    metaTitle: "Dachshund IVDD: Back Problems, Signs, Costs & Prevention",
    description:
      "Why Dachshunds get intervertebral disc disease, how common it is, the warning signs, what treatment costs, the CDDY DNA test, and how to lower the risk.",
    answer:
      "Yes. Dachshunds carry a gene variant (CDDY, an FGF4 retrogene) that makes their spinal discs harden early, and about 1 in 5 develop intervertebral disc disease (IVDD) in their lifetime, most often between 3 and 7 years old. You lower the risk by keeping the dog lean, using ramps instead of jumps, and choosing a puppy from parents screened for the condition.",
    breeds: ["dachshund"],
    category: "Health",
    updated: DACHSHUND,
    sections: [
      {
        heading: "Why Dachshunds are prone to IVDD",
        blocks: [
          { type: "p", text: "The short legs come from an extra copy of the FGF4 gene. In 2017 researchers at UC Davis showed that one of these copies, on chromosome 12 (called CDDY), also makes the discs between the vertebrae dry out and calcify in the first year or two of life. A calcified disc can rupture or bulge into the spinal cord with an ordinary jump. Because nearly all Dachshunds carry CDDY, the gene cannot simply be bred out of the breed; it explains the risk rather than predicting which dog will be affected." },
        ],
      },
      {
        heading: "Warning signs",
        blocks: [
          {
            type: "ul",
            items: [
              "Back or neck pain: a hunched back, crying when picked up, reluctance to lower the head to eat.",
              "Not wanting to jump, climb stairs or walk.",
              "Wobbling, knuckling or dragging the back feet.",
              "Sudden weakness or paralysis of the back legs, or loss of bladder control.",
            ],
          },
          { type: "callout", text: "Sudden weakness in the back legs is an emergency. Keep the dog still, carry it flat, and get to a vet the same day: outcomes after surgery are best within 24–48 hours of losing the ability to walk." },
        ],
      },
      {
        heading: "Treatment and cost",
        blocks: [
          {
            type: "table",
            head: ["Severity", "Usual treatment", "Typical US cost"],
            rows: [
              ["Pain only, still walking", "Strict crate rest for 4–6 weeks, pain relief, anti-inflammatories", "$500–$2,000"],
              ["Wobbly or weak, still walking", "Crate rest or surgery, depending on the vet's assessment", "$1,000–$8,000"],
              ["Cannot walk", "MRI and spinal surgery (hemilaminectomy), then rehabilitation", "$5,000–$12,000"],
            ],
          },
        ],
      },
      {
        heading: "How to lower the risk",
        blocks: [
          {
            type: "ul",
            items: [
              "Keep your Dachshund lean all its life: you should feel the ribs easily and see a waist.",
              "Use ramps for sofas, beds and cars, and carry the dog on stairs.",
              "Lift with one hand under the chest and one under the hindquarters, never by the front legs.",
              "Walk on a harness, not a collar, and keep daily exercise steady rather than in bursts.",
              "Choose a puppy whose parents have been screened: a CDDY DNA result and, ideally, a spinal X-ray at about two years to count calcified discs, as Scandinavian breed clubs do.",
            ],
          },
        ],
      },
    ],
    faqs: [
      { q: "At what age do Dachshunds get IVDD?", a: "Most often between 3 and 7 years old, though it can happen earlier or later. The disc changes that lead to it start in the first two years of life." },
      { q: "Can a Dachshund recover from IVDD?", a: "Most do. Dogs that can still walk usually recover with strict crate rest, and most dogs that have surgery promptly walk again, though some need weeks of rehabilitation." },
      { q: "Is there a DNA test for IVDD in Dachshunds?", a: "There is a DNA test for CDDY, the gene variant that causes early disc degeneration. Nearly every Dachshund carries it, so it shows the inherited risk rather than predicting whether a particular dog will need surgery." },
    ],
    related: ["how-much-does-a-dachshund-cost", "miniature-vs-standard-dachshund", "what-health-tests-should-puppy-parents-have"],
  },
  {
    slug: "miniature-vs-standard-dachshund",
    question: "Miniature vs Standard Dachshund: what is the difference?",
    metaTitle: "Miniature vs Standard Dachshund: Size, Temperament, Cost",
    description:
      "Miniature vs Standard Dachshund compared: adult size and weight, temperament, which suits children or apartments, price, and the three coat types.",
    answer:
      "Size, under one AKC breed standard. A Miniature Dachshund weighs 11 lb or less at 12 months and stands about 5–6 inches tall; a Standard weighs about 16–32 lb and stands 8–9 inches. Temperament, coat types and the back risk are the same. Miniatures suit apartments and lifting on stairs; Standards are sturdier with children and on long walks.",
    breeds: ["dachshund"],
    category: "Breed comparisons",
    updated: DACHSHUND,
    sections: [
      {
        heading: "Side by side",
        blocks: [
          {
            type: "table",
            head: ["", "Miniature", "Standard"],
            rows: [
              ["Adult weight", "11 lb and under at 12 months", "About 16–32 lb"],
              ["Height at the shoulder", "About 5–6 in", "About 8–9 in"],
              ["Lifespan", "Usually 12–16 years, often the upper end", "Usually 12–16 years"],
              ["Exercise", "30–45 minutes a day", "45–60 minutes a day"],
              ["With young children", "Delicate; best with calm, older children", "Sturdier for family life"],
              ["Apartment living", "Easy to carry on stairs", "Fine, but heavier to carry"],
              ["Typical price", "Usually several hundred dollars more", "Usually less"],
            ],
          },
        ],
      },
      {
        heading: "\"Tweenies\" and what the parents tell you",
        blocks: [
          { type: "p", text: "Dogs that finish between the two sizes, about 11–16 lb, are common and are sometimes called tweenies. Miniature is defined by weight at a year old, so no breeder can guarantee a puppy's adult size. The best predictor is both parents' adult weights, and a Miniature from two parents of 9–10 lb is far more likely to stay under 11 lb than one from larger parents." },
        ],
      },
      {
        heading: "Smooth, longhaired or wirehaired",
        blocks: [
          {
            type: "table",
            head: ["Coat", "Grooming", "Temperament often described as"],
            rows: [
              ["Smooth", "A weekly wipe-down; sheds little and often", "The classic, bold Dachshund"],
              ["Longhaired", "Brushing a few times a week; sheds more", "The calmest and most gentle"],
              ["Wirehaired", "Hand-stripping two or three times a year; sheds least", "The most terrier-like and mischievous"],
            ],
          },
          { type: "callout", text: "Coat-type temperament differences are owners' and breeders' observations, not a rule. Each puppy is an individual; ask about the parents' personalities." },
        ],
      },
    ],
    faqs: [
      { q: "Is a Miniature Dachshund a different breed?", a: "No. The AKC registers Miniature and Standard as one breed with one standard; Miniature is a size class, judged by weight at 12 months." },
      { q: "Do Miniature Dachshunds have more back problems?", a: "Both sizes carry the same CDDY gene and similar risk of disc disease. What matters most is keeping the dog lean and avoiding repeated jumping." },
      { q: "Which Dachshund is best with kids?", a: "A Standard is generally the better choice with young children, because it is sturdier. With either size, teach children to sit on the floor to hold the dog, supporting its chest and rear together." },
    ],
    related: ["how-much-does-a-dachshund-cost", "dachshund-colors", "dachshund-ivdd-back-problems"],
  },
  {
    slug: "dachshund-colors",
    question: "What colours and patterns do Dachshunds come in?",
    metaTitle: "Dachshund Colors: Red, Black & Tan, Dapple, Piebald",
    description:
      "Every Dachshund colour and pattern the AKC recognises, what dapple and double dapple mean, why piebald is different, and which colours carry health risks.",
    answer:
      "Dachshunds come in one-colour red and cream; two-colour black, chocolate, blue, Isabella and wild boar, each with tan or cream points; and the patterns dapple, brindle, piebald and sable. Red and black and tan are the most common. Dapple is the Dachshund name for merle: one copy is fine, but two dapple parents should never be bred together.",
    breeds: ["dachshund"],
    category: "Breed comparisons",
    updated: DACHSHUND,
    sections: [
      {
        heading: "Colours",
        blocks: [
          {
            type: "table",
            head: ["Colour", "What it looks like", "Notes"],
            rows: [
              ["Red", "Solid red, from light to deep mahogany", "The most common Dachshund colour"],
              ["Cream", "Pale cream, often born darker", "AKC-accepted"],
              ["Black and tan", "Black with tan on the face, chest and legs", "The classic two-colour"],
              ["Chocolate and tan", "Brown with tan points, liver nose", "AKC-accepted"],
              ["Blue and tan", "Slate grey (dilute black) with tan points", "Dilute coats can be prone to colour dilution alopecia"],
              ["Isabella and tan", "A dilute chocolate, lilac-fawn shade", "Also called fawn"],
              ["Wild boar", "Banded, grizzled hairs", "Most common in wirehaireds"],
            ],
          },
        ],
      },
      {
        heading: "Patterns: dapple, double dapple and piebald",
        blocks: [
          { type: "p", text: "Dapple is the merle gene: lighter, irregular patches over the base colour, sometimes with one or both eyes blue. A dapple puppy has one copy and is healthy. A double dapple inherits a copy from each parent, and that carries a high risk of deafness, small or missing eyes, and blindness. Responsible breeders never breed dapple to dapple, and a dapple's parents' colour DNA should show only one dapple parent." },
          { type: "p", text: "Piebald is a different gene altogether: white with solid patches, from a recessive variant both parents must carry. It has no known link to deafness or blindness. Brindle is dark striping over a red or tan base; sable is red with dark-tipped hairs, seen most often in longhairs." },
          { type: "callout", text: "Every Dachshund we have listed is on our Dachshund page, grouped by colour, coat and size." },
        ],
      },
    ],
    faqs: [
      { q: "What is the rarest Dachshund colour?", a: "Isabella and blue, and true double dapple, are among the least common. Rarity is not a health benefit, and double dapple is a reason for concern rather than a premium." },
      { q: "Is a dapple Dachshund healthy?", a: "A dapple with one copy of the gene is as healthy as any Dachshund. The risk comes from double dapples, bred from two dapple parents." },
      { q: "Do Dachshund puppies change colour?", a: "Some do. Cream puppies are often born darker and lighten, red puppies can deepen, and black and tan points become clearer as the adult coat grows in." },
    ],
    related: ["miniature-vs-standard-dachshund", "how-much-does-a-dachshund-cost", "dachshund-ivdd-back-problems"],
  },
  {
    slug: "what-health-tests-should-puppy-parents-have",
    question: "What health tests should a puppy's parents have?",
    metaTitle: "Health Tests Puppy Parents Should Have, by Breed",
    description:
      "Which health tests a responsible breeder runs on French Bulldog, Cavapoo, Poodle and Dachshund parents — OFA, CAER, BOAS and DNA panels — and how to verify them.",
    answer:
      "It depends on the breed, but always tests run by an independent body, not the breeder. French Bulldog parents need BOAS grading, spine, patella and heart checks; Cavapoo parents need an echocardiogram (especially the Cavalier), eyes, patella, hips and DNA; Poodle parents need eyes, patella, hips and a PRA DNA test; Dachshund parents need eyes, patella and DNA tests for PRA and disc-disease risk. Ask for results you can look up.",
    breeds: ["french-bulldog", "cavapoo", "poodle", "dachshund"],
    category: "Health",
    updated: UPDATED,
    sections: [
      {
        heading: "Recommended parent tests by breed",
        blocks: [
          {
            type: "table",
            head: ["Breed", "Tests to ask for", "Why"],
            rows: [
              ["French Bulldog", "BOAS grade, OFA spine, OFA patella, OFA cardiac, DNA panel", "Airway disease, hemivertebrae, kneecap luxation, heart"],
              ["Cavapoo (both parents)", "Echocardiogram, OFA eyes (CAER), OFA patella, OFA hips, DNA panel", "Mitral valve disease from the Cavalier side; eye, knee and hip disease"],
              ["Toy / Mini Poodle", "OFA eyes (CAER), OFA patella, Legg-Calvé-Perthes, OFA hips, PRA-prcd DNA", "Blindness, kneecap luxation, hip disease"],
              ["Dachshund", "OFA eyes (CAER), OFA patella, cord1-PRA DNA, CDDY genotype; Lafora DNA for Miniature Wirehaireds", "Blindness, kneecap luxation, disc disease, late-onset epilepsy"],
            ],
          },
        ],
      },
      {
        heading: "What the abbreviations mean",
        blocks: [
          {
            type: "ul",
            items: [
              "OFA — the Orthopedic Foundation for Animals, which keeps a public, searchable database of results.",
              "CAER — an annual eye exam by a board-certified veterinary ophthalmologist.",
              "PRA-prcd — a DNA test for a form of progressive retinal atrophy, an inherited cause of blindness.",
              "DNA panel — a test such as Embark that screens for hundreds of inherited conditions at once.",
              "BOAS grade — a breathing assessment for short-nosed breeds, graded 0 to 3.",
              "CDDY — a DNA variant linked to early disc degeneration (IVDD risk), carried by nearly all Dachshunds.",
            ],
          },
        ],
      },
      {
        heading: "How to verify a breeder's results",
        blocks: [
          { type: "p", text: "Ask for each parent's registered name or OFA number, then search the OFA database yourself at ofa.org. DNA results should come as a report from the testing company, ideally with a shareable link. 'Vet checked' is not a health test — every puppy should be vet checked anyway." },
        ],
      },
    ],
    faqs: [
      { q: "Is 'vet checked' the same as health tested?", a: "No. A vet check is a general exam of the puppy. Health testing screens the parents for inherited conditions before they are bred." },
      { q: "Can I look up a dog's OFA results?", a: "Yes. The OFA database at ofa.org is public and searchable by the dog's registered name or number." },
    ],
    related: ["questions-to-ask-a-dog-breeder", "puppy-health-guarantee-explained", "french-bulldog-breathing-problems-boas"],
  },

  // ─────────────────────────────────────────────────────── Buying safely
  {
    slug: "how-to-avoid-puppy-scams",
    question: "How do I avoid puppy scams online?",
    metaTitle: "How Puppy Scams Work (and How to Avoid Them)",
    description:
      "$200 French Bulldogs, fake shipping fees, Facebook puppy scams: the red flags, how to check a breeder, and how to pay a puppy deposit safely.",
    answer:
      "Never pay until you have seen the puppy and its mother on a live video call, verified the breeder's licence or registration yourself, and confirmed the payment details by phone on a number you found independently. Be wary of prices well below market, pressure to pay fast, and sudden 'shipping', 'insurance' or 'crate' fees after you pay.",
    breeds: ["french-bulldog", "cavapoo", "poodle", "dachshund"],
    category: "Buying safely",
    updated: REVISED,
    sections: [
      {
        heading: "How puppy scams work",
        blocks: [
          {
            type: "p",
            text: "Almost every puppy scam follows the same script. A listing with stolen photos offers a popular breed at a low price. The 'breeder' answers quickly and warmly, takes a deposit, then invents costs one after another: shipping, a climate-controlled crate, insurance, vaccinations. The puppy never existed, and each new fee is the scam continuing.",
          },
        ],
      },
      {
        heading: "Why a $200 French Bulldog is a scam",
        blocks: [
          {
            type: "p",
            text: "A French Bulldog puppy from a breeder who health tests the parents usually costs $3,500–$8,000 in the US. Frenchies are expensive to breed: most litters are delivered by caesarean, litters are small and the health tests cost money. A listing at $200–$800, often 'free to a good home, just pay shipping', is the most common bait in puppy fraud. The same goes for Cavapoos and Toy Poodles listed far below the usual range.",
          },
        ],
      },
      {
        heading: "Puppy scams on Facebook and social media",
        blocks: [
          {
            type: "ul",
            items: [
              "Posts in buy-and-sell groups or Marketplace that move the conversation straight to text or WhatsApp.",
              "Brand-new pages with hundreds of puppy photos and no history, address or licence.",
              "'Rehoming' posts for purebred puppies that only ask you to cover delivery.",
              "Comments from 'happy buyers' that are other accounts run by the same person.",
            ],
          },
          {
            type: "p",
            text: "Reverse-search the photos, ask for a live video call with the puppy and its mother, and never pay through a link sent in a message.",
          },
        ],
      },
      {
        heading: "How to pay a puppy deposit safely",
        blocks: [
          {
            type: "p",
            text: "Putting down a deposit to hold a puppy is normal with reputable breeders. What protects it: a written contract stating the amount, what it comes off and when it is refundable; payment details you have confirmed by phone; and a payment method with a record, such as a bank transfer. Never gift cards, crypto or 'friends and family' payments.",
          },
          {
            type: "callout",
            get text() {
              return `You can pay in full or put down ${DEPOSIT_PERCENT}% of the puppy's price; the down payment comes off the price and either payment is refundable within ${DEPOSIT_REFUND_DAYS} days. ${PAYMENT_METHODS_LINE}`;
            },
          },
        ],
      },
      {
        heading: "Nine red flags",
        blocks: [
          {
            type: "ol",
            items: [
              "The price is far below what other breeders charge.",
              "The seller won't do a live video call, or the 'video' is pre-recorded.",
              "The same photos turn up elsewhere in a reverse-image search.",
              "You're pushed to pay a deposit today because 'others are interested'.",
              "Extra fees appear after payment — for shipping, insurance, a special crate or vaccinations.",
              "The 'shipping company' contacts you directly and asks for money.",
              "The seller can't give a licence number, address or parent registration you can check.",
              "Communication is only by text or a free email address.",
              "Payment details change mid-conversation.",
            ],
          },
        ],
      },
      {
        heading: "Checks that protect you",
        blocks: [
          {
            type: "ul",
            items: [
              "Search the breeder's licence on the issuing body's public register.",
              "Ask for parent health results you can look up yourself (for example on ofa.org).",
              "Get a written contract before paying a deposit.",
              "Confirm payment details by calling a number you found independently.",
              "Report suspected scams to the FTC at reportfraud.ftc.gov and to the BBB Scam Tracker.",
            ],
          },
          {
            type: "callout",
            // Getter: the phone number is admin-editable.
            get text() {
              return `Our payment details are only ever sent from an @${KENNEL.domain} address, and we confirm them ${confirmByPhone()} before you send anything. ${PAYMENT_METHODS_LINE}`;
            },
          },
        ],
      },
    ],
    faqs: [
      { q: "Is it safe to buy a puppy online?", a: "It can be, if you verify the breeder, see the puppy live on video, get a written contract and confirm payment details by phone before paying. Most scams fail at least one of those checks." },
      { q: "Is it normal to put a deposit on a puppy?", a: "Yes. Reputable breeders usually take a deposit to hold a puppy, deducted from the final price. Pay it only against a written contract, after a live video call, using payment details confirmed by phone." },
      { q: "What does a puppy deposit scam look like?", a: "A deposit taken for a puppy that does not exist, usually followed by demands for shipping, crate or insurance fees. If new fees appear after you pay, stop and call your bank." },
      { q: "What should I do if I've been scammed?", a: "Contact your bank immediately to try to stop or reverse the payment, then report it to the FTC at reportfraud.ftc.gov, the BBB Scam Tracker and your local police." },
    ],
    related: ["questions-to-ask-a-dog-breeder", "how-flight-nanny-puppy-delivery-works", "puppy-health-guarantee-explained"],
  },
  {
    slug: "questions-to-ask-a-dog-breeder",
    question: "What questions should I ask a dog breeder?",
    metaTitle: "15 Questions to Ask a Dog Breeder Before You Buy",
    description:
      "The questions that separate a responsible breeder from a puppy mill or scam — health testing, the parents, the guarantee, and what happens if things go wrong.",
    answer:
      "Ask to see the mother (in person or on live video), for each parent's health test results you can verify yourself, what the health guarantee covers in writing, what's included in the price, and whether the breeder will take the dog back at any age. A good breeder answers all of these readily — and asks you questions too.",
    breeds: ["french-bulldog", "cavapoo", "poodle", "dachshund"],
    category: "Buying safely",
    updated: UPDATED,
    sections: [
      {
        heading: "About the parents",
        blocks: [
          {
            type: "ol",
            items: [
              "Can I see the mother, in person or on a live video call?",
              "Which health tests have both parents had, and where can I verify them?",
              "How old are the parents, and how many litters has the mother had?",
              "Are the parents registered, and can I see the paperwork?",
            ],
          },
        ],
      },
      {
        heading: "About the puppy",
        blocks: [
          {
            type: "ol",
            items: [
              "What vaccinations, deworming and vet checks will the puppy have had?",
              "Is the puppy microchipped, and in whose name is it registered?",
              "How has the puppy been socialised, and where has it been raised?",
              "At what age will the puppy go home? (Never before 8 weeks.)",
            ],
          },
        ],
      },
      {
        heading: "About the sale",
        blocks: [
          {
            type: "ol",
            items: [
              "What exactly is included in the price?",
              "Is the deposit refundable, and under what conditions?",
              "What does the written health guarantee cover, and for how long?",
              "Will you take the dog back at any age if I can't keep it?",
              "How will the puppy travel to me — and will it ever fly as cargo?",
              "Can I speak to previous buyers?",
              "What questions do you have for me?",
            ],
          },
          { type: "callout", text: "A breeder who asks you nothing about your home and routine is selling a product, not placing a puppy." },
        ],
      },
    ],
    faqs: [
      { q: "What is a red flag when buying a puppy from a breeder?", a: "Refusing to show the mother, no verifiable health testing, puppies always available in many breeds, pressure to pay quickly, and going home before 8 weeks." },
      { q: "How old should a puppy be before leaving the breeder?", a: "At least 8 weeks. Many US states set 8 weeks as the legal minimum for selling a puppy, and Toy breeds sometimes stay a little longer." },
    ],
    related: ["how-to-avoid-puppy-scams", "what-health-tests-should-puppy-parents-have", "puppy-health-guarantee-explained"],
  },
  {
    slug: "puppy-health-guarantee-explained",
    question: "What should a puppy health guarantee cover?",
    metaTitle: "Puppy Health Guarantee Explained: What It Should Cover",
    description:
      "What a fair puppy health guarantee includes — the vet-check window, genetic cover, take-back clauses — and the small print to watch for.",
    answer:
      "A fair puppy health guarantee should include a short window (often 3–10 days) to have your own vet examine the puppy, written cover for hereditary or congenital conditions for at least one to two years, a clear remedy (refund, replacement or treatment costs — your choice), and a take-back promise if you can ever no longer keep the dog.",
    breeds: ["french-bulldog", "cavapoo", "poodle", "dachshund"],
    category: "Buying safely",
    updated: UPDATED,
    sections: [
      {
        heading: "The four parts of a good guarantee",
        blocks: [
          {
            type: "table",
            head: ["Part", "What to look for"],
            rows: [
              ["Vet-check window", "Days to have your own vet examine the puppy, with a remedy if they find a congenital problem."],
              ["Genetic guarantee", "Cover for hereditary conditions diagnosed within a set period — ideally two years or more."],
              ["Remedy", "Your choice of refund or treatment costs, not only a 'replacement puppy'."],
              ["Take-back", "The breeder takes the dog back at any age, for any reason."],
            ],
          },
        ],
      },
      {
        heading: "Small print to watch for",
        blocks: [
          {
            type: "ul",
            items: [
              "Replacement-only remedies that require you to return a dog you are already attached to.",
              "Exclusions for the conditions the breed is best known for (for example breathing in French Bulldogs).",
              "Conditions that void the guarantee for ordinary things, such as feeding a different food.",
              "No guarantee at all on 'pet quality' puppies.",
            ],
          },
        ],
      },
      {
        heading: "Our guarantee",
        blocks: [
          { type: "p", text: "Every puppy we sell has three: a 10-day health guarantee (have your vet examine the puppy, and if they find a congenital problem you choose a full refund or treatment up to the purchase price), a 2-year genetic guarantee, and a lifetime take-back at no fee." },
        ],
      },
    ],
    faqs: [
      { q: "Do puppy lemon laws exist?", a: "Yes. Around 20 US states have 'puppy lemon laws' that give buyers rights if a puppy is sold sick or with a congenital condition. Rules and time limits vary by state, so check your own." },
      { q: "Is a replacement puppy a fair remedy?", a: "Only as one option. A good guarantee lets you keep the dog you love and claim treatment costs or a refund instead." },
    ],
    related: ["questions-to-ask-a-dog-breeder", "what-health-tests-should-puppy-parents-have", "how-to-avoid-puppy-scams"],
  },

  // ──────────────────────────────────────────────────────────── Delivery
  {
    slug: "how-flight-nanny-puppy-delivery-works",
    question: "How does flight nanny puppy delivery work?",
    metaTitle: "Puppy Flight Nanny: How In-Cabin Delivery Works",
    description:
      "Can puppies be shipped safely? How a flight nanny flies your puppy in the cabin to your nearest airport, how the cost is set, and why we never use cargo.",
    answer:
      "A flight nanny is a person who buys a seat on a commercial flight, carries your puppy in an airline-approved carrier under the seat in front, and hands the puppy to you at your nearest major airport. The puppy stays with a person the whole way, unlike air cargo. It is the safest way to fly a puppy long distances.",
    breeds: ["french-bulldog", "cavapoo", "poodle", "dachshund"],
    category: "Delivery",
    updated: REVISED,
    sections: [
      {
        heading: "Can puppies be shipped?",
        blocks: [
          {
            type: "p",
            text: "Yes. Puppies are delivered across the US every day, but how matters. A puppy can travel with a person, by flight nanny or by car, or alone in an airline's cargo hold. Cargo is the cheapest and the riskiest: the puppy is alone for hours, and most airlines refuse short-nosed breeds such as French Bulldogs. If you are having a puppy shipped to you, ask who will be with it the whole way.",
          },
        ],
      },
      {
        heading: "What does a puppy flight nanny cost?",
        blocks: [
          {
            type: "p",
            text: "The cost is the nanny's own flight, the airline's in-cabin pet fee and their time, so it moves with airfare, distance and season; holiday weeks cost more and book up early. Be wary of a 'pet transport fee' from a company you have never heard of: confirm any transport directly with the breeder.",
          },
          {
            type: "callout",
            text: "We quote delivery for each puppy in its information pack, so you see the full cost before you pay a deposit.",
          },
        ],
      },
      {
        heading: "Flight nanny vs ground delivery vs cargo",
        blocks: [
          {
            type: "table",
            head: ["", "Flight nanny", "Ground delivery", "Air cargo"],
            rows: [
              ["Who is with the puppy", "A person, the whole journey", "A driver, the whole journey", "Nobody — travels in the hold"],
              ["Best for", "Long distances", "Within a day's drive", "Not recommended for puppies"],
              ["Handover", "Airport arrivals", "Your door", "Cargo facility"],
              ["Short-nosed breeds (e.g. French Bulldogs)", "Yes, in cabin", "Yes", "Banned by most airlines"],
            ],
          },
        ],
      },
      {
        heading: "What happens on delivery day",
        blocks: [
          {
            type: "ol",
            items: [
              "Before travel the puppy has a vet check; many airlines ask for a health certificate issued within 10 days of the flight.",
              "The nanny checks in with the puppy as an in-cabin pet, in a soft carrier that fits under the seat.",
              "You get the flight details and updates during the journey.",
              "You meet the nanny at arrivals and the puppy is handed over with its records.",
            ],
          },
          {
            type: "callout",
            // Getter: the location is admin-editable, so it is read at render.
            get text() {
              return `How we deliver: within about ${KENNEL.delivery.groundMaxMiles} miles of ${homeBase() ?? "us"} a staff member drives your puppy to your door. Further away, a flight nanny brings them in the cabin. We never ship puppies as cargo.`;
            },
          },
        ],
      },
    ],
    faqs: [
      { q: "What is a flight nanny for dogs?", a: "A person who flies with your puppy in the airplane cabin, in a carrier under the seat in front, and hands the puppy to you at the airport. The puppy is never alone and never in cargo." },
      { q: "Can French Bulldogs fly?", a: "Not in cargo; most US airlines ban short-nosed breeds from the hold. In the cabin with a flight nanny, yes, and that is how we fly them." },
      { q: "How old does a puppy have to be to fly?", a: "At least 8 weeks and fully weaned under US federal rules; some airlines set a higher minimum age." },
      { q: "Is flying stressful for a puppy?", a: "Less than you might expect when a person is with them. Most puppies sleep through the flight in their carrier; cargo, where they are alone in the hold, is far more stressful." },
      { q: "Is a flight nanny legit or a scam?", a: "Flight nannies are a real and common service, but scammers also invent 'pet transport' companies that demand extra fees. Only deal with transport arranged and confirmed by the breeder you have verified." },
    ],
    related: ["how-to-avoid-puppy-scams", "bringing-home-a-new-puppy-checklist"],
  },

  // ────────────────────────────────────────────────────────── New owners
  {
    slug: "bringing-home-a-new-puppy-checklist",
    question: "What do I need before bringing a puppy home?",
    metaTitle: "New Puppy Checklist: What You Need Before Day One",
    description:
      "Everything to buy and set up before your puppy comes home, plus what to expect in the first 48 hours and first week.",
    answer:
      "Before your puppy arrives, get a crate and bed, the food the breeder has been feeding, food and water bowls, a collar or harness with an ID tag, a leash, puppy pads and an enzyme cleaner, chew toys, a soft brush, and a vet appointment booked within the first few days. Puppy-proof one room first rather than the whole house.",
    breeds: ["french-bulldog", "cavapoo", "poodle", "dachshund"],
    category: "New owners",
    updated: UPDATED,
    sections: [
      {
        heading: "Shopping checklist",
        blocks: [
          {
            type: "table",
            head: ["Item", "Why"],
            rows: [
              ["Crate sized for the adult dog, with a divider", "A safe den and the fastest route to house-training"],
              ["The breeder's current food", "Changing food on day one upsets young stomachs; switch gradually later"],
              ["Harness, collar and ID tag", "A harness protects the airway — essential for French Bulldogs"],
              ["Puppy pads and enzyme cleaner", "Enzyme cleaner removes the smell that invites repeat accidents"],
              ["Chew toys of different textures", "Teething runs to about six months"],
              ["Soft slicker brush and comb", "Start daily handling early for Cavapoo and Poodle coats"],
            ],
          },
        ],
      },
      {
        heading: "The first 48 hours",
        blocks: [
          {
            type: "ul",
            items: [
              "Keep the first days quiet — no parties or long car trips.",
              "Take the puppy outside after every sleep, meal and play session.",
              "Expect some crying the first nights; keep the crate near your bed.",
              "Book your vet visit within the window your health guarantee requires.",
            ],
          },
        ],
      },
    ],
    faqs: [
      { q: "When should a new puppy see a vet?", a: "Within the first few days. Most health guarantees require a vet exam within a set window — often 3 to 10 days — to remain valid." },
      { q: "Should a new puppy sleep in a crate?", a: "Usually yes. A crate beside your bed helps the puppy settle, keeps it safe at night and speeds up house-training." },
    ],
    related: ["how-flight-nanny-puppy-delivery-works", "puppy-health-guarantee-explained"],
  },
];

export function guideBySlug(slug: string): Guide | undefined {
  return GUIDES.find((g) => g.slug === slug);
}

export function guidesForBreed(breedSlug: string): Guide[] {
  return GUIDES.filter((g) => g.breeds.includes(breedSlug));
}

export const GUIDE_CATEGORIES: Guide["category"][] = [
  "Costs",
  "Breed comparisons",
  "Health",
  "Buying safely",
  "Delivery",
  "New owners",
];
