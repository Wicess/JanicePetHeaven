/**
 * The breed programs we run: French Bulldog, Cavapoo, Poodle and Dachshund.
 *
 * This is the single source of truth for breed-level copy — the category strip
 * on /adopt, the breed hub pages, and the honest "before you reserve" block on
 * every puppy page all read from here. The seed script imports it too, so a
 * breed added here shows up everywhere at once.
 */

export type RealityCheck = { title: string; body: string };

/**
 * At-a-glance breed facts for the /breeds index. Ranges come from the AKC
 * breed standards (height/weight limits) and published veterinary sources
 * (lifespan) — see BREED_SOURCES. They describe the breed, not a promise
 * about any one puppy.
 */
export type BreedProfile = {
  origin: string;
  height: string;
  weight: string;
  lifespan: string;
  coat: string;
  temperament: string[];
};

export type BreedProgramMeta = {
  slug: string;
  /** Exact value stored in Pet.breedPrimary — used for filtering. */
  breed: string;
  /** Short label for the category strip. */
  label: string;
  tagline: string;
  size: "TOY" | "SMALL" | "MEDIUM" | "LARGE" | "GIANT";
  energyLevel: "LOW" | "MEDIUM" | "HIGH" | "VERY_HIGH";
  goodWithKids: "YES" | "NO" | "UNKNOWN" | "WITH_TRAINING";
  goodWithDogs: "YES" | "NO" | "UNKNOWN" | "WITH_TRAINING";
  goodWithCats: "YES" | "NO" | "UNKNOWN" | "WITH_TRAINING";
  /** Typical all-in price range, in cents, shown on the breed hub. */
  priceRangeCents: [number, number];
  /** Health tests we run on every parent in this program. */
  parentHealthTests: string[];
  /** What a buyer must know before reserving. Deliberately unflattering. */
  realityCheck: RealityCheck[];
  profile?: BreedProfile;
};

/**
 * The built-in programs: what the BreedProgram table was seeded with, and the
 * fallback whenever it is empty or unreachable. Seed scripts read this.
 */
export const DEFAULT_BREED_PROGRAMS: BreedProgramMeta[] = [
  {
    slug: "french-bulldog",
    breed: "French Bulldog",
    label: "French Bulldog",
    tagline: "Small, funny, and far more delicate than the internet admits.",
    profile: {
      origin: "Paris, mid-1800s — toy bulldogs from England crossed with local ratters",
      height: "11–13 in",
      weight: "Under 28 lb (AKC limit)",
      lifespan: "10–12 years",
      coat: "Short and smooth; moderate seasonal shedding",
      temperament: ["Playful", "Alert", "Adaptable"],
    },
    size: "SMALL",
    energyLevel: "MEDIUM",
    goodWithKids: "YES",
    goodWithDogs: "YES",
    goodWithCats: "YES",
    priceRangeCents: [440000, 717500],
    parentHealthTests: [
      "OFA cardiac",
      "OFA patella",
      "OFA spine",
      "Embark DNA panel",
      "BOAS grading",
    ],
    realityCheck: [
      {
        title: "Breathing",
        body: "Frenchies are brachycephalic. Our parents are BOAS-graded and our puppies have open nares, but this will never be a running partner.",
      },
      {
        title: "Heat",
        body: "They cannot regulate temperature. Above 24°C they need shade, water and air conditioning. Heatstroke kills this breed every summer.",
      },
      {
        title: "Flying",
        body: "A Frenchie must never fly cargo — the breed is banned from it for good reason. Ours travel by road or in the cabin with a flight nanny, and the same rule applies if you relocate later.",
      },
      {
        title: "Water",
        body: "They cannot swim — the build sinks them. An unfenced pool is a fatal hazard.",
      },
      {
        title: "Lifetime cost",
        body: "Budget $1,800–$3,000 a year. Insurance runs $90–$160 a month and pre-existing conditions are excluded.",
      },
      {
        title: "Surgery odds",
        body: "Around 1 in 4 need soft-palate or nares surgery ($2,000–$5,500). Allergies and skin-fold care are near-universal.",
      },
    ],
  },
  {
    slug: "cavapoo",
    breed: "Cavapoo",
    label: "Cavapoo",
    tagline: "Cavalier King Charles × Poodle — soft, people-obsessed, and high-maintenance in the coat.",
    profile: {
      origin: "Cavalier King Charles Spaniel × Poodle; popularised in Australia in the 1990s as the Cavoodle",
      height: "10–15 in",
      weight: "8–25 lb, set by the Poodle parent's size",
      lifespan: "12–15 years",
      coat: "Soft, wavy to curly; shedding varies by generation",
      temperament: ["Affectionate", "Gentle", "People-focused"],
    },
    size: "SMALL",
    energyLevel: "MEDIUM",
    goodWithKids: "YES",
    goodWithDogs: "YES",
    goodWithCats: "YES",
    priceRangeCents: [245000, 450000],
    parentHealthTests: [
      "OFA cardiac (echocardiogram)",
      "OFA eyes (CAER)",
      "OFA patella",
      "OFA hips",
      "Embark DNA panel incl. Episodic Falling, Curly Coat/Dry Eye and PRA-prcd",
    ],
    realityCheck: [
      {
        title: "Hearts",
        body: "The Cavalier side carries mitral valve disease, the breed's leading cause of death. We echo-test Cavalier parents every year, but no breeder can rule it out — budget for annual heart checks from age five.",
      },
      {
        title: "Not hypoallergenic",
        body: "No dog is. F1B puppies (75% Poodle) usually shed least, F1s vary within the same litter. If allergies are the deciding factor, meet the puppy before you commit.",
      },
      {
        title: "Grooming",
        body: "A professional groom every 6–8 weeks ($70–$120 each) plus brushing several times a week. Skip it and the coat mats to the skin.",
      },
      {
        title: "Being alone",
        body: "Bred as companions on both sides, Cavapoos struggle with long days alone. If the house is empty 9–5, plan for a dog walker or daycare.",
      },
      {
        title: "Size varies",
        body: "\"Toy\" and \"mini\" are estimates from the parents' weights. An adult Cavapoo can land anywhere from 8 to 25 lb.",
      },
      {
        title: "Lifetime cost",
        body: "Budget $1,500–$2,600 a year after purchase, with grooming the largest single line.",
      },
    ],
  },
  {
    slug: "poodle",
    breed: "Poodle",
    label: "Poodle",
    tagline: "Toy and Miniature Poodles — sharp, athletic, and nothing like the show-ring cliché.",
    profile: {
      origin: "Germany, as a water retriever; refined in France",
      height: "Toy up to 10\u00a0in · Miniature 10–15\u00a0in",
      weight: "Toy 4–6\u00a0lb · Miniature 10–15\u00a0lb",
      lifespan: "Around 14 years, often longer",
      coat: "Dense, curly single coat; very low shedding",
      temperament: ["Intelligent", "Eager to learn", "Active"],
    },
    size: "SMALL",
    energyLevel: "HIGH",
    goodWithKids: "WITH_TRAINING",
    goodWithDogs: "YES",
    goodWithCats: "YES",
    priceRangeCents: [350000, 480000],
    parentHealthTests: [
      "OFA patella",
      "OFA eyes (CAER)",
      "OFA Legg-Calvé-Perthes",
      "OFA hips",
      "Embark DNA panel incl. PRA-prcd",
    ],
    realityCheck: [
      {
        title: "Brains need work",
        body: "Poodles rank among the most trainable breeds, and a bored one invents its own jobs — barking, chewing, escaping. Plan on training and puzzle work every day, not just walks.",
      },
      {
        title: "Grooming",
        body: "The coat grows continuously. A professional clip every 4–6 weeks ($65–$110) and daily brushing if you keep it long.",
      },
      {
        title: "Toys are fragile",
        body: "A Toy Poodle under 6 lb can break a leg jumping off a sofa or being dropped by a child. With children under six we usually recommend a Miniature.",
      },
      {
        title: "Teeth",
        body: "Small Poodles crowd their teeth. Daily brushing and a professional cleaning every year or two are normal, not optional.",
      },
      {
        title: "Long-lived",
        body: "Toy and Miniature Poodles typically live around 14 years and many go well beyond. That is a commitment well past most puppy plans.",
      },
      {
        title: "Lifetime cost",
        body: "Budget $1,400–$2,400 a year after purchase, mostly grooming and dental care.",
      },
    ],
  },
  {
    slug: "dachshund",
    breed: "Dachshund",
    label: "Dachshund",
    tagline: "Miniature and Standard Dachshunds — big personality, long back, and a nose that leads the way.",
    profile: {
      origin: "Germany, bred to hunt badgers",
      height: "Miniature 5–6\u00a0in · Standard 8–9\u00a0in",
      weight: "Miniature 11\u00a0lb and under · Standard 16–32\u00a0lb",
      lifespan: "Usually 12–16 years",
      coat: "Smooth, longhaired or wirehaired; moderate shedding",
      temperament: ["Bold", "Loyal", "Curious"],
    },
    size: "SMALL",
    energyLevel: "MEDIUM",
    goodWithKids: "WITH_TRAINING",
    goodWithDogs: "YES",
    goodWithCats: "WITH_TRAINING",
    priceRangeCents: [250000, 400000],
    parentHealthTests: [
      "OFA eyes (CAER)",
      "OFA patella",
      "OFA cardiac",
      "Embark DNA panel incl. cord1-PRA",
      "CDDY (IVDD risk) genotype",
    ],
    realityCheck: [
      {
        title: "The back",
        body: "Roughly 1 in 5 Dachshunds will have intervertebral disc disease (IVDD) in their lifetime. Keep them lean, use ramps instead of letting them jump off furniture, and carry them on stairs. Surgery, if it comes to that, costs $5,000–$12,000.",
      },
      {
        title: "Weight is everything",
        body: "A few extra pounds on a long spine raises the risk of a slipped disc. Measured meals, few treats, and a waistline you can see from above, for life.",
      },
      {
        title: "They bark",
        body: "Dachshunds were bred to bay at a badger underground, and they still have a big-dog bark. Expect alert barking at the door and the window; a \"quiet\" cue needs teaching early.",
      },
      {
        title: "House training",
        body: "Dachshunds are known as one of the slower breeds to house-train, especially in wet or cold weather. Plan for months of routine, not weeks.",
      },
      {
        title: "Independent mind",
        body: "A scent hound makes its own decisions. Reward-based training works; harsh correction makes them dig in. Keep them on a lead or in a fenced yard: a scent wins over recall.",
      },
      {
        title: "Lifetime cost",
        body: "Budget $1,300–$2,200 a year after purchase, and start pet insurance before the first vet visit, because back problems are common and expensive.",
      },
    ],
  },
];

/**
 * Programs we no longer run. Off the public site — no hub, no nav entry, no
 * schema — but kept so the seed scripts that build their demo litters still
 * resolve. Their old /breeds URLs 308 to /breeds (see next.config.ts).
 */
export const RETIRED_BREED_PROGRAMS: BreedProgramMeta[] = [
  {
    slug: "labrador-retriever",
    breed: "Labrador Retriever",
    label: "Labrador",
    tagline: "The default family dog, for good reasons and one hard one.",
    size: "LARGE",
    energyLevel: "HIGH",
    goodWithKids: "YES",
    goodWithDogs: "YES",
    goodWithCats: "YES",
    priceRangeCents: [240000, 275000],
    parentHealthTests: [
      "OFA hips",
      "OFA elbows",
      "OFA eyes (CAER)",
      "EIC / CNM / PRA by DNA",
    ],
    realityCheck: [
      {
        title: "Exercise is not optional",
        body: "Two hours a day, every day, for the first eight years. A Labrador that does not get it will rearrange your house instead.",
      },
      {
        title: "Adolescence is real",
        body: "Between 8 and 18 months they forget everything they learned. This is the age most Labradors are surrendered. Plan for it.",
      },
      {
        title: "Weight",
        body: "This breed carries a gene variant that removes the feeling of fullness. They will eat until they are ill. Measured meals for life.",
      },
      {
        title: "Hips and elbows",
        body: "Both parents are OFA-scored, but no test eliminates risk. Keep them lean and off stairs during growth.",
      },
      {
        title: "Shedding",
        body: "Twice a year, catastrophically, and lightly the rest of the time. Not a breed for a spotless house.",
      },
      {
        title: "Lifetime cost",
        body: "Budget $1,600–$2,600 a year. Larger dogs mean larger doses, larger beds and larger vet bills.",
      },
    ],
  },
  {
    slug: "golden-retriever",
    breed: "Golden Retriever",
    label: "Golden Retriever",
    tagline: "Everything you have heard is true, including the hair.",
    size: "LARGE",
    energyLevel: "HIGH",
    goodWithKids: "YES",
    goodWithDogs: "YES",
    goodWithCats: "YES",
    priceRangeCents: [260000, 290000],
    parentHealthTests: [
      "OFA hips",
      "OFA elbows",
      "OFA cardiac (by cardiologist)",
      "OFA eyes (CAER)",
      "Embark DNA panel",
    ],
    realityCheck: [
      {
        title: "Cancer risk",
        body: "The hardest fact about this breed: roughly 60% of Goldens die of cancer. We test parents and track lines, but no breeder can promise otherwise.",
      },
      {
        title: "The coat",
        body: "Twenty minutes of brushing, three times a week, forever. Skip it and you get mats that need shaving out under sedation.",
      },
      {
        title: "They cannot be alone",
        body: "This breed is more prone to separation distress than almost any other. A ten-hour workday away from home does not suit a Golden.",
      },
      {
        title: "Mouthiness",
        body: "Golden puppies carry things constantly, including your hands and your children's sleeves. It passes with training, not with time.",
      },
      {
        title: "Joints",
        body: "Both parents are OFA hip, elbow, heart and eye tested. Keep growth slow — no forced running before 14 months.",
      },
      {
        title: "Lifetime cost",
        body: "Budget $1,900–$3,200 a year, and start pet insurance before the first vet visit, not after.",
      },
    ],
  },
  {
    slug: "german-shepherd",
    breed: "German Shepherd",
    label: "German Shepherd",
    tagline: "A working dog first. Give it a job or it will invent one.",
    size: "LARGE",
    energyLevel: "VERY_HIGH",
    goodWithKids: "YES",
    goodWithDogs: "WITH_TRAINING",
    goodWithCats: "WITH_TRAINING",
    priceRangeCents: [300000, 325000],
    parentHealthTests: [
      "OFA hips",
      "OFA elbows",
      "Degenerative myelopathy (DM) by DNA",
      "Embark DNA panel",
    ],
    realityCheck: [
      {
        title: "This is a working breed",
        body: "Not a pet that happens to be large. Without daily mental work — training, scent, obedience — a Shepherd becomes anxious and destructive.",
      },
      {
        title: "Socialisation window",
        body: "Weeks 8 to 16 decide the adult dog. Miss it and you get reactivity that takes years and a behaviourist to undo.",
      },
      {
        title: "Guarding instinct",
        body: "They will make decisions about visitors on your behalf unless taught otherwise. A feature that becomes a liability without training.",
      },
      {
        title: "Hips, elbows and DM",
        body: "Both parents are OFA hip and elbow scored and DM-clear by DNA. Growth must be kept slow and lean.",
      },
      {
        title: "Not a first dog",
        body: "We decline most first-time owners for this breed. If this is your first dog, ask us about a Labrador instead — we would rather that than a return.",
      },
      {
        title: "Lifetime cost",
        body: "Budget $2,000–$3,400 a year including training, which for this breed is not optional spending.",
      },
    ],
  },
];

/**
 * The live list, edited in /admin/breeds. Read synchronously in ~20 places,
 * so like KENNEL it is one shared array that breed-programs-store.ts refreshes
 * in place from the database (on boot, at most every few minutes, and the
 * moment an admin saves). Never reassign it — mutate via applyBreedPrograms.
 * Code that runs at import time must not copy it; read it when rendering.
 */
export const BREED_PROGRAMS: BreedProgramMeta[] = [...DEFAULT_BREED_PROGRAMS];

export function applyBreedPrograms(programs: BreedProgramMeta[]) {
  BREED_PROGRAMS.splice(0, BREED_PROGRAMS.length, ...programs);
}

/** Looks a program up by its URL slug, for the /breeds/[slug] hubs. */
export function programBySlug(slug: string): BreedProgramMeta | undefined {
  return BREED_PROGRAMS.find((p) => p.slug === slug);
}

/** Look up a program from the value stored in `Pet.breedPrimary`. */
export function programForBreed(
  breedPrimary: string | null | undefined,
): BreedProgramMeta | undefined {
  if (!breedPrimary) return undefined;
  return BREED_PROGRAMS.find((b) => b.breed === breedPrimary);
}

/** Where the BreedProfile figures come from, shown under the /breeds index. */
export const BREED_SOURCES: { label: string; url: string }[] = [
  { label: "AKC breed standard: French Bulldog", url: "https://www.akc.org/dog-breeds/french-bulldog/" },
  { label: "Poodle Club of America: AKC breed standard", url: "https://poodleclubofamerica.org/akc-breed-standard/" },
  { label: "AKC breed standard: Dachshund", url: "https://www.akc.org/dog-breeds/dachshund/" },
  { label: "VetCompass: longevity of UK dog breeds", url: "https://www.rvc.ac.uk/vetcompass" },
];
