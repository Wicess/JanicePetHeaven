/**
 * The reusable breed-program seeder.
 *
 * Extracted from the French Bulldog script so all four programs are built by
 * one implementation. The dealing rules, alt-text generation and health-record
 * schedules are the part that must not drift between breeds — a second copy of
 * this logic is how one breed quietly ends up with duplicate alt text or an
 * empty vet timeline.
 */

import type { PrismaClient, Prisma } from "@prisma/client";
import type { BreedProgram } from "./data/puppies";
import { videoForPuppy } from "./data/puppies";

export const PHOTOS_PER_PUPPY = 6;

/** Where the programs are run from — matches the kennel address used site-wide. */
export const LOCATION = { city: "Waxhaw", state: "NC", zip: "28173" };

// ---------------------------------------------------------------------------
// Photo dealing
// ---------------------------------------------------------------------------

/**
 * Splits a breed's photo pool across its litter so that:
 *   - every photo in the pool is used at least once,
 *   - each puppy gets exactly `perPuppy` distinct photos,
 *   - each puppy's primary is unique, because that is the one the grid shows
 *     and repeats there are the ones a visitor actually notices.
 *
 * Round-robin guarantees coverage; the padding pass tops each bucket up from
 * elsewhere in the pool, skipping anything the bucket already holds.
 *
 * A pool smaller than `puppyCount` cannot give every puppy a unique primary,
 * and a pool smaller than `perPuppy` cannot fill a gallery without repeats
 * within one puppy. Both are reported by `poolStrain` rather than silently
 * tolerated.
 */
export function dealPhotos(
  pool: string[],
  puppyCount: number,
  perPuppy: number,
): string[][] {
  const buckets: string[][] = Array.from({ length: puppyCount }, () => []);

  pool.forEach((url, i) => buckets[i % puppyCount].push(url));

  for (let b = 0; b < puppyCount; b++) {
    for (let step = 1; buckets[b].length < perPuppy; step++) {
      if (step > pool.length) break; // pool too small to fill distinctly
      const candidate = pool[(b * perPuppy + step) % pool.length];
      if (!buckets[b].includes(candidate)) buckets[b].push(candidate);
    }
  }

  return buckets.map((b) => b.slice(0, perPuppy));
}

/** How hard a breed's pool is being stretched, for honest reporting. */
export function poolStrain(poolSize: number, slots: number) {
  return {
    poolSize,
    slots,
    /** Average number of times each photo appears across the breed. */
    reuseFactor: poolSize > 0 ? slots / poolSize : 0,
    uniquePrimariesPossible: poolSize,
  };
}

/**
 * One alt string per gallery position. Every photo of every puppy ends up with
 * a different sentence, each carrying the name, colour and breed — the three
 * things image search can actually match a query against.
 */
const ALT_TEMPLATES: ((
  name: string,
  color: string,
  breed: string,
) => string)[] = [
  (n, c, b) => `${n}, a ${c} ${b} puppy, sitting and looking at the camera`,
  (n, c, b) => `${n} the ${c} ${b} puppy exploring indoors`,
  (n, c, b) => `Head study of ${n}, a ${c} ${b} puppy from our home programme`,
  (n, c, b) => `${n}, a ${c} ${b} puppy, mid-play on the rug`,
  (n, c, b) => `${n} asleep — ${c} ${b} puppy raised underfoot in our home`,
  (n, c, b) => `Full-body photograph of ${n}, a ${c} ${b} puppy, standing square`,
];

// ---------------------------------------------------------------------------
// Health records
// ---------------------------------------------------------------------------

const WEEK_MS = 7 * 24 * 60 * 60 * 1000;

/** Approximate whelp date from the puppy's age, so records land in order. */
export function birthDate(ageMonths: number): Date {
  const d = new Date();
  d.setMonth(d.getMonth() - ageMonths);
  return d;
}

const atWeek = (born: Date, week: number) =>
  new Date(born.getTime() + week * WEEK_MS);

/**
 * The core puppy schedule. Only milestones the puppy is actually old enough to
 * have reached are written, and the next one becomes the `dueAt` on the last
 * record — which is what the page renders as "next due".
 */
const VACCINE_SCHEDULE: { week: number; vaccine: string; notes: string }[] = [
  { week: 6, vaccine: "DHPP (1 of 4)", notes: "Distemper, hepatitis, parainfluenza, parvovirus." },
  { week: 8, vaccine: "Bordetella (intranasal)", notes: "Given intranasally to avoid a second injection at the same visit." },
  { week: 9, vaccine: "DHPP (2 of 4)", notes: "No reaction at the injection site." },
  { week: 12, vaccine: "DHPP (3 of 4)", notes: "Weight and temperature normal at time of vaccination." },
  { week: 12, vaccine: "Rabies", notes: "Administered at twelve weeks per North Carolina state law." },
  { week: 16, vaccine: "DHPP (4 of 4)", notes: "Completes the primary course; booster due at twelve months." },
];

function vaccinationsFor(
  petId: string,
  ageMonths: number,
): Prisma.VaccinationRecordCreateManyInput[] {
  const born = birthDate(ageMonths);
  const ageWeeks = ageMonths * 4.345;

  const given = VACCINE_SCHEDULE.filter((v) => v.week <= ageWeeks);
  const next = VACCINE_SCHEDULE.find((v) => v.week > ageWeeks);

  return given.map((v, i) => ({
    petId,
    vaccine: v.vaccine,
    administeredAt: atWeek(born, v.week),
    dueAt: i === given.length - 1 && next ? atWeek(born, next.week) : null,
    lotNumber: `LOT-${String(v.week).padStart(2, "0")}${v.vaccine.slice(0, 2).toUpperCase()}`,
    notes: v.notes,
  }));
}

type MedicalEntry = {
  week: number;
  type: Prisma.MedicalRecordCreateManyInput["type"];
  title: string;
  notes: string;
  costUsd?: number;
};

/** Applies to every breed. */
const BASE_MEDICAL: MedicalEntry[] = [
  {
    week: 0,
    type: "EXAM",
    title: "Newborn wellness check",
    notes: "Whelped without intervention. Palate intact, suckling well, weight gain normal over the first 72 hours.",
    costUsd: 85,
  },
  {
    week: 2,
    type: "TREATMENT",
    title: "Deworming — first round",
    notes: "Pyrantel pamoate. Repeated fortnightly to twelve weeks.",
    costUsd: 20,
  },
  {
    week: 6,
    type: "EXAM",
    title: "Six-week veterinary examination",
    notes: "Heart auscultated clear, no murmur. Umbilicus closed. Bite aligned.",
    costUsd: 120,
  },
  {
    week: 7,
    type: "OTHER",
    title: "Microchip implanted",
    notes: "ISO 11784/11785 chip placed between the shoulder blades and registered to the kennel pending transfer.",
    costUsd: 45,
  },
  {
    week: 10,
    type: "NOTE",
    title: "Faecal float — negative",
    notes: "No ova or parasites seen. Repeated before the puppy goes home.",
    costUsd: 35,
  },
];

/**
 * Breed-specific checks, keyed by program slug.
 *
 * These exist because each breed hub publishes a different "reality check" and
 * a different set of parent health tests, and a puppy page that cannot answer
 * the question its own copy raises is worse than one that stays quiet. The
 * brachycephalic BOAS grading is meaningless for a Labrador; the elbow scoring
 * that matters for a Shepherd is not what a Frenchie buyer asks about.
 */
const BREED_MEDICAL: Record<string, MedicalEntry[]> = {
  "french-bulldog": [
    {
      week: 8,
      type: "EXAM",
      title: "BOAS functional grading",
      notes: "Graded by an accredited assessor after a three-minute exercise tolerance test. Grade 0 — no respiratory noise at rest or after exertion.",
      costUsd: 160,
    },
    {
      week: 9,
      type: "EXAM",
      title: "Patella and spine check",
      notes: "Patellae stable bilaterally, no luxation on manipulation. Spine palpated with no evidence of hemivertebrae.",
      costUsd: 110,
    },
  ],
  "labrador-retriever": [
    {
      week: 8,
      type: "EXAM",
      title: "Hip and elbow conformation check",
      notes: "Gait assessed and joints manipulated with no laxity found. Both parents are OFA hip and elbow scored — the puppy's own formal scoring cannot be done until two years.",
      costUsd: 120,
    },
    {
      week: 9,
      type: "NOTE",
      title: "Exercise-induced collapse (EIC) status",
      notes: "Clear by parentage — both parents DNA tested clear, so no copy of the variant can be inherited.",
      costUsd: 0,
    },
  ],
  "golden-retriever": [
    {
      week: 8,
      type: "EXAM",
      title: "Cardiac auscultation and eye check",
      notes: "No murmur detected. Eyes clear on examination; both parents hold current ophthalmologist certificates.",
      costUsd: 140,
    },
    {
      week: 9,
      type: "NOTE",
      title: "Ichthyosis and PRA status",
      notes: "Clear by parentage on both. Recorded here because the breed's two most-asked-about DNA results should not require an email to obtain.",
      costUsd: 0,
    },
  ],
  "german-shepherd": [
    {
      week: 8,
      type: "EXAM",
      title: "Hip, elbow and spine assessment",
      notes: "Joints manipulated with no laxity. Topline and gait normal for age. Both parents hip and elbow scored before mating.",
      costUsd: 130,
    },
    {
      week: 9,
      type: "NOTE",
      title: "Degenerative myelopathy (DM) status",
      notes: "Clear by parentage — both parents DNA tested clear of the SOD1 variant.",
      costUsd: 0,
    },
  ],
};

function medicalFor(
  petId: string,
  ageMonths: number,
  programSlug: string,
  vetName: string,
): Prisma.MedicalRecordCreateManyInput[] {
  const born = birthDate(ageMonths);
  const ageWeeks = ageMonths * 4.345;

  const schedule = [...BASE_MEDICAL, ...(BREED_MEDICAL[programSlug] ?? [])].sort(
    (a, b) => a.week - b.week,
  );

  return schedule
    .filter((m) => m.week <= ageWeeks)
    .map((m) => ({
      petId,
      type: m.type,
      title: m.title,
      notes: m.notes,
      recordedAt: atWeek(born, m.week),
      vetName,
      cost: m.costUsd != null ? String(m.costUsd) : null,
    }));
}

const VET_NAME = "Dr. Alina Reyes DVM, Waxhaw Veterinary Clinic";

// ---------------------------------------------------------------------------
// Seeder
// ---------------------------------------------------------------------------

export interface SeedResult {
  slug: string;
  breed: string;
  puppies: number;
  photoSlots: number;
  photosUsed: number;
  poolSize: number;
  videos: number;
  vaccinations: number;
  medical: number;
}

/**
 * Seeds one breed program. Idempotent: pets are upserted by slug and their
 * media and health records are rebuilt, so re-running never duplicates rows.
 */
export async function seedBreedProgram(
  db: PrismaClient,
  program: BreedProgram,
): Promise<SeedResult> {
  const galleries = dealPhotos(
    program.photos,
    program.puppies.length,
    PHOTOS_PER_PUPPY,
  );

  let photoSlots = 0;
  let vaccineCount = 0;
  let medicalCount = 0;

  for (const [index, pup] of program.puppies.entries()) {
    const slug = `${program.slug}-${pup.name.toLowerCase()}`;

    const data = {
      name: pup.name,
      species: "DOG" as const,
      breedPrimary: program.breed,
      sex: pup.sex,
      ageMonths: pup.ageMonths,
      size: program.size,
      weightLbs: pup.weightLbs,
      color: pup.color,
      bio: pup.bio,
      temperamentNotes: pup.temperament,
      energyLevel: program.energyLevel,
      goodWithKids: program.goodWithKids,
      goodWithDogs: program.goodWithDogs,
      goodWithCats: program.goodWithCats,
      // No eight-to-sixteen week puppy is house-trained, and claiming
      // otherwise sets the buyer up to be disappointed in week one.
      isHouseTrained: false,
      status: pup.status,
      intakeSource: "BORN_IN_CARE" as const,
      intakeDate: birthDate(pup.ageMonths),
      adoptionFeeCents: pup.priceCents,
      // Desexing is the new owner's vet's call at the right age for the
      // breed, so every puppy leaves entire.
      isSpayedNeutered: false,
      shelterCity: LOCATION.city,
      shelterState: LOCATION.state,
      shelterZip: LOCATION.zip,
    };

    const pet = await db.pet.upsert({
      where: { slug },
      update: data,
      create: {
        slug,
        ...data,
        microchipId: `985141${String(100000 + index * 1327 + program.slug.length * 31).slice(0, 6)}`,
      },
    });

    // Rebuild rather than append, so a re-run cannot stack duplicate media.
    await db.petMedia.deleteMany({ where: { petId: pet.id } });

    const photos = galleries[index];
    await db.petMedia.createMany({
      data: photos.map((url, i) => ({
        petId: pet.id,
        url,
        type: "PHOTO" as const,
        altText: ALT_TEMPLATES[i % ALT_TEMPLATES.length](
          pup.name,
          pup.color.toLowerCase(),
          program.breed,
        ),
        isPrimary: i === 0,
        sortOrder: i,
      })),
    });
    photoSlots += photos.length;

    await db.petMedia.create({
      data: {
        petId: pet.id,
        url: videoForPuppy(program, index),
        type: "VIDEO",
        altText: `Video of ${pup.name}, a ${pup.color.toLowerCase()} ${program.breed} puppy, moving and playing`,
        isPrimary: false,
        sortOrder: photos.length,
      },
    });

    await db.vaccinationRecord.deleteMany({ where: { petId: pet.id } });
    const vaccines = vaccinationsFor(pet.id, pup.ageMonths);
    await db.vaccinationRecord.createMany({ data: vaccines });
    vaccineCount += vaccines.length;

    await db.medicalRecord.deleteMany({ where: { petId: pet.id } });
    const medical = medicalFor(pet.id, pup.ageMonths, program.slug, VET_NAME);
    await db.medicalRecord.createMany({ data: medical });
    medicalCount += medical.length;
  }

  return {
    slug: program.slug,
    breed: program.breed,
    puppies: program.puppies.length,
    photoSlots,
    photosUsed: new Set(galleries.flat()).size,
    poolSize: program.photos.length,
    videos: program.puppies.length,
    vaccinations: vaccineCount,
    medical: medicalCount,
  };
}
