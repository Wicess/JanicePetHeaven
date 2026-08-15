import { PrismaClient, type Prisma } from "@prisma/client";
import {
  BREED_PROGRAMS,
  photosForPuppy,
  videoForPuppy,
} from "./data/puppies";

const db = new PrismaClient();

type PetSeed = Omit<Prisma.PetCreateInput, "media"> & {
  photos: { url: string; alt: string }[];
};

const PETS: PetSeed[] = [
  {
    slug: "willow",
    name: "Willow",
    species: "DOG",
    breedPrimary: "Border Collie",
    breedSecondary: "Mix",
    sex: "FEMALE",
    ageMonths: 18,
    size: "MEDIUM",
    weightLbs: "38.5",
    color: "Black & white",
    bio: "Willow is a curious, affectionate young dog who loves long walks and gentle company. She is house-trained and gets along beautifully with other dogs.",
    temperamentNotes:
      "Calm indoors, playful outdoors. Sensitive to loud noises.",
    energyLevel: "MEDIUM",
    goodWithKids: "YES",
    goodWithDogs: "YES",
    goodWithCats: "UNKNOWN",
    isHouseTrained: true,
    status: "AVAILABLE",
    intakeSource: "OWNER_SURRENDER",
    adoptionFeeCents: 25000,
    isSpayedNeutered: true,
    shelterCity: "Austin",
    shelterState: "TX",
    shelterZip: "78704",
    photos: [
      {
        url: "https://images.unsplash.com/photo-1583511655857-d19b40a7a54e?auto=format&fit=crop&w=1600&q=90",
        alt: "Border Collie mix sitting calmly outdoors",
      },
    ],
  },
  {
    slug: "rufus",
    name: "Rufus",
    species: "DOG",
    breedPrimary: "Labrador Retriever",
    sex: "MALE",
    ageMonths: 96,
    size: "LARGE",
    weightLbs: "72.0",
    color: "Yellow",
    bio: "Rufus is a gentle senior who would love a quiet home with a sunny spot to nap. He walks well on a leash and adores children.",
    energyLevel: "LOW",
    goodWithKids: "YES",
    goodWithDogs: "YES",
    goodWithCats: "YES",
    isHouseTrained: true,
    status: "AVAILABLE",
    intakeSource: "STRAY",
    adoptionFeeCents: 15000,
    isSpayedNeutered: true,
    shelterCity: "Austin",
    shelterState: "TX",
    shelterZip: "78704",
    photos: [
      {
        url: "https://images.unsplash.com/photo-1552053831-71594a27632d?auto=format&fit=crop&w=1600&q=90",
        alt: "Yellow Labrador with kind eyes",
      },
    ],
  },
  {
    slug: "juno",
    name: "Juno",
    species: "DOG",
    breedPrimary: "Australian Shepherd",
    sex: "FEMALE",
    ageMonths: 8,
    size: "MEDIUM",
    weightLbs: "26.4",
    color: "Tri-color",
    bio: "Juno is a smart, eager puppy who learns commands almost as quickly as you can teach them. Looking for an active family with patience for the puppy phase.",
    energyLevel: "HIGH",
    goodWithKids: "YES",
    goodWithDogs: "YES",
    goodWithCats: "UNKNOWN",
    isHouseTrained: false,
    status: "AVAILABLE",
    intakeSource: "TRANSFER",
    adoptionFeeCents: 30000,
    isSpayedNeutered: true,
    shelterCity: "Austin",
    shelterState: "TX",
    shelterZip: "78704",
    photos: [
      {
        url: "https://images.unsplash.com/photo-1568572933382-74d440642117?auto=format&fit=crop&w=1600&q=90",
        alt: "Australian Shepherd puppy looking alert",
      },
    ],
  },
  {
    slug: "miso",
    name: "Miso",
    species: "DOG",
    breedPrimary: "Shiba Inu",
    breedSecondary: "Mix",
    sex: "MALE",
    ageMonths: 36,
    size: "SMALL",
    weightLbs: "21.0",
    color: "Cream",
    bio: "Miso is independent, tidy, and very food-motivated. He needs a calm adult home and ideally no other dogs to share his snacks.",
    energyLevel: "MEDIUM",
    goodWithKids: "WITH_TRAINING",
    goodWithDogs: "NO",
    goodWithCats: "UNKNOWN",
    isHouseTrained: true,
    status: "AVAILABLE",
    intakeSource: "OWNER_SURRENDER",
    adoptionFeeCents: 22500,
    isSpayedNeutered: true,
    shelterCity: "Austin",
    shelterState: "TX",
    shelterZip: "78704",
    photos: [
      {
        url: "https://images.unsplash.com/photo-1583337130417-3346a1be7dee?auto=format&fit=crop&w=1600&q=90",
        alt: "Shiba Inu with curled tail",
      },
    ],
  },
  {
    slug: "cocoa",
    name: "Cocoa",
    species: "DOG",
    breedPrimary: "Pit Bull",
    breedSecondary: "Mix",
    sex: "FEMALE",
    ageMonths: 48,
    size: "LARGE",
    weightLbs: "58.0",
    color: "Brown brindle",
    bio: "Cocoa is a sweet, leaning-on-your-leg kind of girl. She's been at the shelter the longest and is overdue for a couch of her own.",
    temperamentNotes: "Loves people, treats, and slow morning walks.",
    energyLevel: "LOW",
    goodWithKids: "YES",
    goodWithDogs: "WITH_TRAINING",
    goodWithCats: "UNKNOWN",
    isHouseTrained: true,
    status: "AVAILABLE",
    intakeSource: "STRAY",
    adoptionFeeCents: 10000,
    isSpayedNeutered: true,
    shelterCity: "Austin",
    shelterState: "TX",
    shelterZip: "78704",
    photos: [
      {
        url: "https://images.unsplash.com/photo-1561037404-61cd46aa615b?auto=format&fit=crop&w=1600&q=90",
        alt: "Brown brindle pit bull mix smiling",
      },
    ],
  },
  {
    slug: "scout",
    name: "Scout",
    species: "DOG",
    breedPrimary: "Beagle",
    sex: "MALE",
    ageMonths: 24,
    size: "SMALL",
    weightLbs: "24.0",
    color: "Tri-color",
    bio: "Scout is a bright, curious beagle with a nose that runs the show. Best in a fenced yard and a home that loves a good adventure walk.",
    energyLevel: "HIGH",
    goodWithKids: "YES",
    goodWithDogs: "YES",
    goodWithCats: "WITH_TRAINING",
    isHouseTrained: true,
    status: "AVAILABLE",
    intakeSource: "TRANSFER",
    adoptionFeeCents: 27500,
    isSpayedNeutered: true,
    shelterCity: "Austin",
    shelterState: "TX",
    shelterZip: "78704",
    photos: [
      {
        url: "https://images.unsplash.com/photo-1505628346881-b72b27e84530?auto=format&fit=crop&w=1600&q=90",
        alt: "Beagle outdoors with ears flopping",
      },
    ],
  },
  {
    slug: "honey",
    name: "Honey",
    species: "DOG",
    breedPrimary: "Golden Retriever",
    sex: "FEMALE",
    ageMonths: 30,
    size: "LARGE",
    weightLbs: "62.0",
    color: "Golden",
    bio: "Honey is the kind of dog who introduces herself by leaning into you and never leaving. She's gentle with kids, calm with cats, and absolutely radiant in sunshine.",
    temperamentNotes: "Patient, eager to please, loves water.",
    energyLevel: "MEDIUM",
    goodWithKids: "YES",
    goodWithDogs: "YES",
    goodWithCats: "YES",
    isHouseTrained: true,
    status: "AVAILABLE",
    intakeSource: "OWNER_SURRENDER",
    adoptionFeeCents: 32000,
    isSpayedNeutered: true,
    shelterCity: "Austin",
    shelterState: "TX",
    shelterZip: "78704",
    photos: [
      {
        url: "https://images.unsplash.com/photo-1535268647677-300dbf3d78d1?auto=format&fit=crop&w=1600&q=90",
        alt: "Golden Retriever sitting in warm sunlight",
      },
    ],
  },
  {
    slug: "biscuit",
    name: "Biscuit",
    species: "DOG",
    breedPrimary: "French Bulldog",
    sex: "MALE",
    ageMonths: 14,
    size: "SMALL",
    weightLbs: "23.0",
    color: "Cream",
    bio: "Biscuit's whole personality is one big eyebrow raise. Apartment-friendly, snore-friendly, and very serious about a 4pm walk.",
    energyLevel: "LOW",
    goodWithKids: "YES",
    goodWithDogs: "YES",
    goodWithCats: "YES",
    isHouseTrained: true,
    status: "AVAILABLE",
    intakeSource: "OWNER_SURRENDER",
    adoptionFeeCents: 35000,
    isSpayedNeutered: true,
    shelterCity: "Austin",
    shelterState: "TX",
    shelterZip: "78704",
    photos: [
      {
        url: "https://images.unsplash.com/photo-1583337130417-3346a1be7dee?auto=format&fit=crop&w=1600&q=90",
        alt: "Cream French Bulldog looking up",
      },
    ],
  },
  {
    slug: "pippin",
    name: "Pippin",
    species: "DOG",
    breedPrimary: "Corgi",
    breedSecondary: "Mix",
    sex: "FEMALE",
    ageMonths: 6,
    size: "SMALL",
    weightLbs: "12.5",
    color: "Tan & white",
    bio: "Pippin is six months of pure joy. She has the corgi sprint, the corgi sploot, and a deep belief that all hands belong on her belly.",
    energyLevel: "HIGH",
    goodWithKids: "YES",
    goodWithDogs: "YES",
    goodWithCats: "UNKNOWN",
    isHouseTrained: false,
    status: "AVAILABLE",
    intakeSource: "BORN_IN_CARE",
    adoptionFeeCents: 30000,
    isSpayedNeutered: false,
    shelterCity: "Austin",
    shelterState: "TX",
    shelterZip: "78704",
    photos: [
      {
        url: "https://images.unsplash.com/photo-1612536057832-2ff7ead58194?auto=format&fit=crop&w=1600&q=90",
        alt: "Corgi puppy mid-play",
      },
    ],
  },
  {
    slug: "atlas",
    name: "Atlas",
    species: "DOG",
    breedPrimary: "German Shepherd",
    breedSecondary: "Mix",
    sex: "MALE",
    ageMonths: 42,
    size: "LARGE",
    weightLbs: "78.0",
    color: "Black & tan",
    bio: "Atlas takes his job — being your best friend — extremely seriously. He's looking for an experienced handler with space to roam and patience for steady, daily training.",
    temperamentNotes: "Confident, loyal, calm in the home, alert outside.",
    energyLevel: "HIGH",
    goodWithKids: "WITH_TRAINING",
    goodWithDogs: "WITH_TRAINING",
    goodWithCats: "NO",
    isHouseTrained: true,
    status: "AVAILABLE",
    intakeSource: "TRANSFER",
    adoptionFeeCents: 25000,
    isSpayedNeutered: true,
    shelterCity: "Austin",
    shelterState: "TX",
    shelterZip: "78704",
    photos: [
      {
        url: "https://images.unsplash.com/photo-1589941013453-ec89f33b5e95?auto=format&fit=crop&w=1600&q=90",
        alt: "German Shepherd standing tall in a field",
      },
    ],
  },
  {
    slug: "olive",
    name: "Olive",
    species: "DOG",
    breedPrimary: "Dachshund",
    sex: "FEMALE",
    ageMonths: 60,
    size: "TOY",
    weightLbs: "9.5",
    color: "Red",
    bio: "Olive is convinced she's much bigger than she actually is. Confident, opinionated, devoted to one person at a time. Best as the only pet.",
    energyLevel: "MEDIUM",
    goodWithKids: "WITH_TRAINING",
    goodWithDogs: "NO",
    goodWithCats: "UNKNOWN",
    isHouseTrained: true,
    status: "AVAILABLE",
    intakeSource: "OWNER_SURRENDER",
    adoptionFeeCents: 18000,
    isSpayedNeutered: true,
    shelterCity: "Austin",
    shelterState: "TX",
    shelterZip: "78704",
    photos: [
      {
        url: "https://images.unsplash.com/photo-1612774412771-005ed8e861d2?auto=format&fit=crop&w=1600&q=90",
        alt: "Red dachshund close-up",
      },
    ],
  },
  {
    slug: "moose",
    name: "Moose",
    species: "DOG",
    breedPrimary: "Bernese Mountain Dog",
    breedSecondary: "Mix",
    sex: "MALE",
    ageMonths: 22,
    size: "GIANT",
    weightLbs: "98.0",
    color: "Tri-color",
    bio: "Moose is a gentle giant with a velvet coat and a heart twice his size. He's looking for a family that loves long walks and even longer naps.",
    energyLevel: "MEDIUM",
    goodWithKids: "YES",
    goodWithDogs: "YES",
    goodWithCats: "YES",
    isHouseTrained: true,
    status: "AVAILABLE",
    intakeSource: "TRANSFER",
    adoptionFeeCents: 28000,
    isSpayedNeutered: true,
    shelterCity: "Austin",
    shelterState: "TX",
    shelterZip: "78704",
    photos: [
      {
        url: "https://images.unsplash.com/photo-1599839575945-a9e5af0c3fa5?auto=format&fit=crop&w=1600&q=90",
        alt: "Bernese Mountain Dog puppy outdoors",
      },
    ],
  },
];

const PRODUCT_CATEGORIES = [
  { slug: "collars-leashes", name: "Collars & Leashes", sortOrder: 1 },
  { slug: "beds-blankets", name: "Beds & Blankets", sortOrder: 2 },
  { slug: "toys-chews", name: "Toys & Chews", sortOrder: 3 },
  { slug: "bowls-feeders", name: "Bowls & Feeders", sortOrder: 4 },
  { slug: "grooming", name: "Grooming", sortOrder: 5 },
  { slug: "starter-kits", name: "Adoption Starter Kits", sortOrder: 6 },
];

const BLOG_CATEGORIES = [
  { slug: "adoption-tips", name: "Adoption Tips" },
  { slug: "puppy-care", name: "Puppy Care" },
  { slug: "training", name: "Training" },
  { slug: "rescue-stories", name: "Rescue Stories" },
];

const BLOG_POSTS: {
  slug: string;
  title: string;
  excerpt: string;
  contentMdx: string;
  categorySlug: string;
  coverImage: string;
  readingTimeMin: number;
  tags: string[];
}[] = [
  {
    slug: "first-week-with-a-rescue-dog",
    title: "The first week with a rescue dog",
    excerpt:
      "What to expect, what to skip, and how to give your new dog a calm landing.",
    contentMdx:
      "# The first week\n\nGo slow. Keep the world small. Most rescues need three days to decompress, three weeks to settle, and three months to feel at home.",
    categorySlug: "adoption-tips",
    coverImage:
      "https://images.unsplash.com/photo-1450778869180-41d0601e046e?auto=format&fit=crop&w=1600&q=90",
    readingTimeMin: 4,
    tags: ["new-pet", "transition"],
  },
  {
    slug: "preparing-your-home-for-a-puppy",
    title: "Preparing your home for a puppy",
    excerpt:
      "A short checklist for the night before pickup — supplies, safe zones, and the boring-but-essential prep.",
    contentMdx:
      "# Preparing your home\n\nA crate, a quiet corner, baby gates, and a vet picked out. That's most of the battle.",
    categorySlug: "puppy-care",
    coverImage:
      "https://images.unsplash.com/photo-1601758228041-f3b2795255f1?auto=format&fit=crop&w=1600&q=90",
    readingTimeMin: 5,
    tags: ["puppy", "preparation"],
  },
  {
    slug: "how-cocoa-found-her-couch",
    title: "How Cocoa finally found her couch",
    excerpt:
      "After 14 months at the shelter, a quiet morning walk turned into the rest of her life.",
    contentMdx:
      "# Cocoa's story\n\nLong-stay dogs are not difficult dogs — usually they're just unlucky in timing. Here's what changed for Cocoa.",
    categorySlug: "rescue-stories",
    coverImage:
      "https://images.unsplash.com/photo-1587300003388-59208cc962cb?auto=format&fit=crop&w=1600&q=90",
    readingTimeMin: 6,
    tags: ["rescue-story"],
  },
  {
    slug: "loose-leash-walking-without-the-fight",
    title: "Loose-leash walking without the fight",
    excerpt:
      "A surprisingly small set of habits will turn a tugging dog into a calm walking partner.",
    contentMdx:
      "# Loose-leash walking\n\nReward when the leash is loose. Stop when it's tight. Repeat. The trick is consistency, not equipment.",
    categorySlug: "training",
    coverImage:
      "https://images.unsplash.com/photo-1601758174039-c3b21abe3a48?auto=format&fit=crop&w=1600&q=90",
    readingTimeMin: 5,
    tags: ["training", "leash"],
  },
  {
    slug: "introducing-a-new-dog-to-your-cat",
    title: "Introducing a new dog to your cat",
    excerpt:
      "Slow is fast. A scent-then-sight-then-supervised approach over 7–14 days saves months of household tension.",
    contentMdx:
      "# Introducing dog and cat\n\nKeep them separated for the first 24 hours. Swap blankets so they share scents. After a few days, do controlled visual meetings through a baby gate. Reward calm. Don't rush it — this is a marathon, not a sprint.",
    categorySlug: "adoption-tips",
    coverImage:
      "https://images.unsplash.com/photo-1535268647677-300dbf3d78d1?auto=format&fit=crop&w=1600&q=90",
    readingTimeMin: 6,
    tags: ["multi-pet", "introductions"],
  },
  {
    slug: "what-to-feed-a-puppy-in-the-first-year",
    title: "What to feed a puppy in the first year",
    excerpt:
      "A practical guide to puppy nutrition: how much, how often, and the food rules that actually matter.",
    contentMdx:
      "# Feeding your puppy\n\nUntil 6 months, feed three times a day. After that, twice. Choose a food labeled for growth or all life stages, and avoid sudden changes. Talk to your vet about portion sizes — every puppy is different.",
    categorySlug: "puppy-care",
    coverImage:
      "https://images.unsplash.com/photo-1591946614720-90a587da4a36?auto=format&fit=crop&w=1600&q=90",
    readingTimeMin: 7,
    tags: ["puppy", "nutrition"],
  },
  {
    slug: "the-night-rufus-came-home",
    title: "The night Rufus came home",
    excerpt:
      "After eight years in three different homes, a quiet senior Lab finally found his last one.",
    contentMdx:
      "# Rufus's story\n\nRufus had been bounced around for most of his life. The Lewis family wasn't looking for a senior dog — but the moment he walked into their living room, he sighed and lay down on their rug like he'd always lived there.",
    categorySlug: "rescue-stories",
    coverImage:
      "https://images.unsplash.com/photo-1552053831-71594a27632d?auto=format&fit=crop&w=1600&q=90",
    readingTimeMin: 5,
    tags: ["rescue-story", "senior-dog"],
  },
  {
    slug: "crate-training-without-the-tears",
    title: "Crate training without the tears",
    excerpt:
      "Done right, the crate becomes the safest, calmest place in your dog's day. Here's how to get there.",
    contentMdx:
      "# Crate training\n\nThe crate isn't a punishment — it's a den. Feed meals inside it. Toss treats in randomly. Build up time in tiny steps. By week two, most dogs walk in on their own to nap.",
    categorySlug: "training",
    coverImage:
      "https://images.unsplash.com/photo-1568572933382-74d440642117?auto=format&fit=crop&w=1600&q=90",
    readingTimeMin: 5,
    tags: ["training", "crate"],
  },
  {
    slug: "what-actually-comes-in-an-adoption-fee",
    title: "What actually comes in an adoption fee",
    excerpt:
      "Spoiler: a couple hundred dollars covers a lot more than people realize. Here's a breakdown.",
    contentMdx:
      "# The adoption fee\n\nA $250 fee at AdoptSphere covers the spay/neuter surgery, all core vaccines, deworming, microchip and registration, and a basic vet exam. The market value is closer to $700 — the rest is subsidized by donations.",
    categorySlug: "adoption-tips",
    coverImage:
      "https://images.unsplash.com/photo-1583511655857-d19b40a7a54e?auto=format&fit=crop&w=1600&q=90",
    readingTimeMin: 4,
    tags: ["adoption", "fees"],
  },
];

async function main() {
  for (const c of PRODUCT_CATEGORIES) {
    await db.productCategory.upsert({
      where: { slug: c.slug },
      update: c,
      create: c,
    });
  }
  for (const c of BLOG_CATEGORIES) {
    await db.blogCategory.upsert({
      where: { slug: c.slug },
      update: c,
      create: c,
    });
  }

  for (const p of PETS) {
    const { photos, ...rest } = p;
    const pet = await db.pet.upsert({
      where: { slug: rest.slug as string },
      update: {
        ...rest,
        sterilizationDate: undefined,
        holdUntil: undefined,
      } as Prisma.PetUpdateInput,
      create: rest as Prisma.PetCreateInput,
    });
    // Reset and reseed media for the pet
    await db.petMedia.deleteMany({ where: { petId: pet.id } });
    for (const [i, photo] of photos.entries()) {
      await db.petMedia.create({
        data: {
          petId: pet.id,
          url: photo.url,
          altText: photo.alt,
          isPrimary: i === 0,
          sortOrder: i,
        },
      });
    }
  }

  const collars = await db.productCategory.findUnique({
    where: { slug: "collars-leashes" },
  });
  if (collars) {
    const product = await db.product.upsert({
      where: { slug: "everyday-leather-collar" },
      update: {
        videoUrl:
          "https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ForBiggerJoyrides.mp4",
      },
      create: {
        slug: "everyday-leather-collar",
        name: "Everyday Leather Collar",
        shortDescription:
          "Soft, full-grain leather. Made to age beautifully.",
        description:
          "A simple, durable everyday collar in vegetable-tanned leather with a solid brass buckle. Available in three earthy tones.",
        categoryId: collars.id,
        basePriceCents: 4800,
        isActive: true,
        isFeatured: true,
        images: [
          "https://images.unsplash.com/photo-1601758228041-f3b2795255f1?auto=format&fit=crop&w=1400&q=90",
        ],
        videoUrl:
          "https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ForBiggerJoyrides.mp4",
        tags: ["leather", "everyday"],
      },
    });
    await db.productVariant.upsert({
      where: { sku: "COLLAR-LTHR-S-TAN" },
      update: {},
      create: {
        productId: product.id,
        sku: "COLLAR-LTHR-S-TAN",
        name: "Small / Tan",
        optionValues: { size: "S", color: "Tan" },
        priceCents: 4800,
        inventoryQty: 25,
      },
    });
    await db.productVariant.upsert({
      where: { sku: "COLLAR-LTHR-M-TAN" },
      update: {},
      create: {
        productId: product.id,
        sku: "COLLAR-LTHR-M-TAN",
        name: "Medium / Tan",
        optionValues: { size: "M", color: "Tan" },
        priceCents: 4800,
        inventoryQty: 30,
      },
    });
  }

  // -- Beds & blankets ----
  const beds = await db.productCategory.findUnique({
    where: { slug: "beds-blankets" },
  });
  if (beds) {
    const bed = await db.product.upsert({
      where: { slug: "linen-cloud-dog-bed" },
      update: {
        videoUrl:
          "https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/BigBuckBunny.mp4",
      },
      create: {
        slug: "linen-cloud-dog-bed",
        name: "Linen Cloud Dog Bed",
        shortDescription: "Stonewashed linen, generous fill, washable cover.",
        description:
          "A dog bed that doesn't shout for attention. Stonewashed linen cover, recycled-fiber fill that holds its shape, removable and washable inner sleeve. Three sizes.",
        categoryId: beds.id,
        basePriceCents: 12900,
        isActive: true,
        isFeatured: true,
        images: [
          "https://images.unsplash.com/photo-1601758228041-f3b2795255f1?auto=format&fit=crop&w=1400&q=90",
        ],
        videoUrl:
          "https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/BigBuckBunny.mp4",
        tags: ["bed", "linen"],
      },
    });
    for (const v of [
      { sku: "BED-LINEN-S", name: "Small (24×18)", price: 12900, qty: 15 },
      { sku: "BED-LINEN-M", name: "Medium (32×22)", price: 14900, qty: 18 },
      { sku: "BED-LINEN-L", name: "Large (40×28)", price: 17900, qty: 12 },
    ]) {
      await db.productVariant.upsert({
        where: { sku: v.sku },
        update: {},
        create: {
          productId: bed.id,
          sku: v.sku,
          name: v.name,
          optionValues: { size: v.name },
          priceCents: v.price,
          inventoryQty: v.qty,
        },
      });
    }
  }

  // -- Toys ----
  const toys = await db.productCategory.findUnique({
    where: { slug: "toys-chews" },
  });
  if (toys) {
    const toy = await db.product.upsert({
      where: { slug: "natural-rubber-tug-rope" },
      update: {
        videoUrl:
          "https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ForBiggerFun.mp4",
      },
      create: {
        slug: "natural-rubber-tug-rope",
        name: "Natural Rubber Tug Rope",
        shortDescription: "Rope-and-rubber, for the dogs who play hard.",
        description:
          "Heavy-duty cotton rope wrapped around a natural rubber core. Floats, takes a beating, dishwasher safe. Two sizes.",
        categoryId: toys.id,
        basePriceCents: 2200,
        isActive: true,
        images: [
          "https://images.unsplash.com/photo-1601758174039-c3b21abe3a48?auto=format&fit=crop&w=1400&q=90",
        ],
        videoUrl:
          "https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ForBiggerFun.mp4",
        tags: ["toy"],
      },
    });
    for (const v of [
      { sku: "TUG-RUBBER-S", name: "Small", price: 2200, qty: 40 },
      { sku: "TUG-RUBBER-L", name: "Large", price: 2800, qty: 30 },
    ]) {
      await db.productVariant.upsert({
        where: { sku: v.sku },
        update: {},
        create: {
          productId: toy.id,
          sku: v.sku,
          name: v.name,
          optionValues: { size: v.name },
          priceCents: v.price,
          inventoryQty: v.qty,
        },
      });
    }
  }

  // -- Bowls ----
  const bowls = await db.productCategory.findUnique({
    where: { slug: "bowls-feeders" },
  });
  if (bowls) {
    const bowl = await db.product.upsert({
      where: { slug: "weighted-stoneware-bowl" },
      update: {
        videoUrl:
          "https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ForBiggerBlazes.mp4",
      },
      create: {
        slug: "weighted-stoneware-bowl",
        name: "Weighted Stoneware Bowl",
        shortDescription: "Heavy enough to stay put. Pretty enough to leave out.",
        description:
          "Hand-glazed stoneware in three colorways. Stays in place during eager dinners. Dishwasher safe.",
        categoryId: bowls.id,
        basePriceCents: 3400,
        isActive: true,
        images: [
          "https://images.unsplash.com/photo-1583511655857-d19b40a7a54e?auto=format&fit=crop&w=1400&q=90",
        ],
        videoUrl:
          "https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ForBiggerBlazes.mp4",
        tags: ["bowl", "stoneware"],
      },
    });
    for (const v of [
      { sku: "BOWL-CLAY", name: "Clay", price: 3400, qty: 20 },
      { sku: "BOWL-OAT", name: "Oat", price: 3400, qty: 22 },
      { sku: "BOWL-INK", name: "Ink", price: 3400, qty: 14 },
    ]) {
      await db.productVariant.upsert({
        where: { sku: v.sku },
        update: {},
        create: {
          productId: bowl.id,
          sku: v.sku,
          name: v.name,
          optionValues: { color: v.name },
          priceCents: v.price,
          inventoryQty: v.qty,
        },
      });
    }
  }

  const starterKits = await db.productCategory.findUnique({
    where: { slug: "starter-kits" },
  });
  if (starterKits) {
    const kit = await db.product.upsert({
      where: { slug: "first-day-home-kit" },
      update: {
        videoUrl:
          "https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ElephantsDream.mp4",
      },
      create: {
        slug: "first-day-home-kit",
        name: "First Day Home Kit",
        shortDescription:
          "Crate, leash, collar, bowls, and a little something to chew.",
        description:
          "Everything a new dog needs in their first week — bundled at a discount.",
        categoryId: starterKits.id,
        basePriceCents: 14900,
        isActive: true,
        isFeatured: true,
        images: [
          "https://images.unsplash.com/photo-1591946614720-90a587da4a36?auto=format&fit=crop&w=1400&q=90",
        ],
        videoUrl:
          "https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ElephantsDream.mp4",
        tags: ["starter-kit"],
      },
    });
    await db.productVariant.upsert({
      where: { sku: "KIT-FIRSTDAY-MED" },
      update: {},
      create: {
        productId: kit.id,
        sku: "KIT-FIRSTDAY-MED",
        name: "Medium dog",
        optionValues: { size: "Medium" },
        priceCents: 14900,
        inventoryQty: 12,
      },
    });
  }

  // -- Grooming ------------------------------------------------------------
  const grooming = await db.productCategory.findUnique({
    where: { slug: "grooming" },
  });
  if (grooming) {
    const brush = await db.product.upsert({
      where: { slug: "double-sided-grooming-brush" },
      update: {},
      create: {
        slug: "double-sided-grooming-brush",
        name: "Double-sided Grooming Brush",
        shortDescription:
          "Pin side for tangles, bristle side for shine. Wood handle.",
        description:
          "A classic two-in-one brush that handles both undercoat and topcoat. Sustainably sourced beechwood handle, stainless pins, soft natural bristles. Easy on coats, easier on hands.",
        categoryId: grooming.id,
        basePriceCents: 1800,
        isActive: true,
        images: [
          "https://images.unsplash.com/photo-1605568427561-40dd23c2acea?auto=format&fit=crop&w=1400&q=90",
        ],
        tags: ["grooming", "brush"],
      },
    });
    await db.productVariant.upsert({
      where: { sku: "BRUSH-WOOD-2SIDE" },
      update: {},
      create: {
        productId: brush.id,
        sku: "BRUSH-WOOD-2SIDE",
        name: "One size",
        optionValues: { size: "Standard" },
        priceCents: 1800,
        inventoryQty: 45,
      },
    });

    const shampoo = await db.product.upsert({
      where: { slug: "oat-and-honey-shampoo" },
      update: {},
      create: {
        slug: "oat-and-honey-shampoo",
        name: "Oat & Honey Shampoo",
        shortDescription:
          "pH-balanced, plant-based, smells like a really good morning.",
        description:
          "Our gentlest formula — colloidal oatmeal, raw honey, and aloe. Free of sulfates and dyes. Vet-approved for sensitive skin and recurring itchers.",
        categoryId: grooming.id,
        basePriceCents: 2200,
        isActive: true,
        images: [
          "https://images.unsplash.com/photo-1599839575945-a9e5af0c3fa5?auto=format&fit=crop&w=1400&q=90",
        ],
        tags: ["grooming", "shampoo"],
      },
    });
    await db.productVariant.upsert({
      where: { sku: "SHAMPOO-OAT-16OZ" },
      update: {},
      create: {
        productId: shampoo.id,
        sku: "SHAMPOO-OAT-16OZ",
        name: "16 oz bottle",
        optionValues: { size: "16 oz" },
        priceCents: 2200,
        inventoryQty: 38,
      },
    });
  }

  // -- Bowls (extra) -------------------------------------------------------
  const bowlsExtra = await db.productCategory.findUnique({
    where: { slug: "bowls-feeders" },
  });
  if (bowlsExtra) {
    const slowBowl = await db.product.upsert({
      where: { slug: "slow-feeder-bowl" },
      update: {},
      create: {
        slug: "slow-feeder-bowl",
        name: "Slow-feeder Bowl",
        shortDescription:
          "Turns a 30-second meal into a five-minute puzzle. Anti-gulp.",
        description:
          "Food-safe silicone with a maze pattern. Helps with bloat, slows fast eaters, dishwasher safe. Three colorways.",
        categoryId: bowlsExtra.id,
        basePriceCents: 2600,
        isActive: true,
        images: [
          "https://images.unsplash.com/photo-1542736667-069246bdbc6d?auto=format&fit=crop&w=1400&q=90",
        ],
        tags: ["bowl", "slow-feeder"],
      },
    });
    for (const v of [
      { sku: "SLOW-BOWL-CLAY", name: "Clay" },
      { sku: "SLOW-BOWL-OAT", name: "Oat" },
      { sku: "SLOW-BOWL-MOSS", name: "Moss" },
    ]) {
      await db.productVariant.upsert({
        where: { sku: v.sku },
        update: {},
        create: {
          productId: slowBowl.id,
          sku: v.sku,
          name: v.name,
          optionValues: { color: v.name },
          priceCents: 2600,
          inventoryQty: 18,
        },
      });
    }
  }

  // -- Toys (extra) --------------------------------------------------------
  const toysExtra = await db.productCategory.findUnique({
    where: { slug: "toys-chews" },
  });
  if (toysExtra) {
    const treat = await db.product.upsert({
      where: { slug: "rubber-treat-puzzle" },
      update: {},
      create: {
        slug: "rubber-treat-puzzle",
        name: "Rubber Treat Puzzle",
        shortDescription:
          "Stuff it with peanut butter and earn 20 minutes of peace.",
        description:
          "Dishwasher-safe natural rubber, freezer-friendly, takes a beating. The kind of toy that makes vet visits and rainstorms manageable.",
        categoryId: toysExtra.id,
        basePriceCents: 1900,
        isActive: true,
        isFeatured: true,
        images: [
          "https://images.unsplash.com/photo-1576201836106-db1758fd1c97?auto=format&fit=crop&w=1400&q=90",
        ],
        tags: ["toy", "puzzle"],
      },
    });
    for (const v of [
      { sku: "PUZZLE-RUBBER-S", name: "Small", price: 1900, qty: 50 },
      { sku: "PUZZLE-RUBBER-L", name: "Large", price: 2400, qty: 35 },
    ]) {
      await db.productVariant.upsert({
        where: { sku: v.sku },
        update: {},
        create: {
          productId: treat.id,
          sku: v.sku,
          name: v.name,
          optionValues: { size: v.name },
          priceCents: v.price,
          inventoryQty: v.qty,
        },
      });
    }
  }

  // -- Apparel-style collar ------------------------------------------------
  const collarsExtra = await db.productCategory.findUnique({
    where: { slug: "collars-leashes" },
  });
  if (collarsExtra) {
    const harness = await db.product.upsert({
      where: { slug: "no-pull-harness" },
      update: {},
      create: {
        slug: "no-pull-harness",
        name: "No-pull Walking Harness",
        shortDescription:
          "Front-clip control without the choke. Padded chest, rugged webbing.",
        description:
          "A walking harness that actually fits. Front and back clip points, four adjustment straps, and breathable padding. Reflective stitching for evening walks.",
        categoryId: collarsExtra.id,
        basePriceCents: 4200,
        isActive: true,
        images: [
          "https://images.unsplash.com/photo-1601758125946-6ec2ef64daf8?auto=format&fit=crop&w=1400&q=90",
        ],
        tags: ["harness", "walking"],
      },
    });
    for (const v of [
      { sku: "HARNESS-S-OAT", name: "Small / Oat", price: 4200, qty: 24 },
      { sku: "HARNESS-M-OAT", name: "Medium / Oat", price: 4200, qty: 30 },
      { sku: "HARNESS-L-OAT", name: "Large / Oat", price: 4200, qty: 22 },
    ]) {
      await db.productVariant.upsert({
        where: { sku: v.sku },
        update: {},
        create: {
          productId: harness.id,
          sku: v.sku,
          name: v.name,
          optionValues: { size: v.name },
          priceCents: v.price,
          inventoryQty: v.qty,
        },
      });
    }
  }

  for (const post of BLOG_POSTS) {
    const cat = await db.blogCategory.findUnique({
      where: { slug: post.categorySlug },
    });
    if (!cat) continue;
    await db.blogPost.upsert({
      where: { slug: post.slug },
      update: {
        title: post.title,
        excerpt: post.excerpt,
        contentMdx: post.contentMdx,
        coverImage: post.coverImage,
        readingTimeMin: post.readingTimeMin,
        tags: post.tags,
        status: "PUBLISHED",
        publishedAt: new Date(),
        categoryId: cat.id,
      },
      create: {
        slug: post.slug,
        title: post.title,
        excerpt: post.excerpt,
        contentMdx: post.contentMdx,
        coverImage: post.coverImage,
        readingTimeMin: post.readingTimeMin,
        tags: post.tags,
        status: "PUBLISHED",
        publishedAt: new Date(),
        categoryId: cat.id,
      },
    });
  }

  // -- Events ---------------------------------------------------------------
  const inDays = (d: number) => {
    const t = new Date();
    t.setDate(t.getDate() + d);
    t.setHours(10, 0, 0, 0);
    return t;
  };

  await db.event.upsert({
    where: { slug: "spring-adoption-fair" },
    update: {},
    create: {
      slug: "spring-adoption-fair",
      title: "Spring Adoption Fair",
      description:
        "Meet 30+ dogs, talk to fosters, and bring home a friend. Coffee, treats, and a few surprises.",
      startTime: inDays(7),
      endTime: new Date(inDays(7).getTime() + 1000 * 60 * 60 * 5),
      location: "Zilker Park, Austin TX",
      capacity: 400,
      type: "ADOPTION_FAIR",
      isPublished: true,
      coverImage:
        "https://images.unsplash.com/photo-1450778869180-41d0601e046e?auto=format&fit=crop&w=1400&q=90",
    },
  });

  await db.event.upsert({
    where: { slug: "puppy-yoga-fundraiser" },
    update: {},
    create: {
      slug: "puppy-yoga-fundraiser",
      title: "Puppy Yoga Fundraiser",
      description:
        "Yoga, puppies, and a very low chance of completing a single sun salutation. All proceeds support medical care.",
      startTime: inDays(14),
      endTime: new Date(inDays(14).getTime() + 1000 * 60 * 90),
      location: "AdoptSphere HQ, Austin TX",
      capacity: 60,
      type: "FUNDRAISER",
      isPublished: true,
      coverImage:
        "https://images.unsplash.com/photo-1601758228041-f3b2795255f1?auto=format&fit=crop&w=1400&q=90",
    },
  });

  await db.event.upsert({
    where: { slug: "free-vaccination-drive" },
    update: {},
    create: {
      slug: "free-vaccination-drive",
      title: "Free Vaccination Drive",
      description:
        "Free core vaccines and microchipping for community pets. First-come, first-served.",
      startTime: inDays(21),
      endTime: new Date(inDays(21).getTime() + 1000 * 60 * 60 * 4),
      location: "South Austin Community Center",
      capacity: 200,
      type: "VACCINATION_DRIVE",
      isPublished: true,
      coverImage:
        "https://images.unsplash.com/photo-1576201836106-db1758fd1c97?auto=format&fit=crop&w=1400&q=90",
    },
  });

  await db.event.upsert({
    where: { slug: "rescue-stories-night" },
    update: {},
    create: {
      slug: "rescue-stories-night",
      title: "Rescue Stories Night",
      description:
        "An evening of short readings and slideshows from adopters and fosters. Dogs welcome. Snacks included.",
      startTime: inDays(28),
      endTime: new Date(inDays(28).getTime() + 1000 * 60 * 60 * 2),
      location: "AdoptSphere HQ, Austin TX",
      capacity: 80,
      type: "COMMUNITY",
      isPublished: true,
      coverImage:
        "https://images.unsplash.com/photo-1450778869180-41d0601e046e?auto=format&fit=crop&w=1400&q=90",
    },
  });

  await db.event.upsert({
    where: { slug: "weekend-pack-walk" },
    update: {},
    create: {
      slug: "weekend-pack-walk",
      title: "Weekend Pack Walk",
      description:
        "A casual three-mile loop along the river. Bring your dog (or borrow one of ours). Coffee at the start, treats at the end.",
      startTime: inDays(5),
      endTime: new Date(inDays(5).getTime() + 1000 * 60 * 90),
      location: "Lady Bird Lake Trailhead, Austin TX",
      capacity: 60,
      type: "COMMUNITY",
      isPublished: true,
      coverImage:
        "https://images.unsplash.com/photo-1601758174039-c3b21abe3a48?auto=format&fit=crop&w=1400&q=90",
    },
  });

  // -- Admin user -----------------------------------------------------------
  await db.user.upsert({
    where: { email: "admin@adoptsphere.local" },
    update: { role: "ADMIN", name: "AdoptSphere Admin" },
    create: {
      email: "admin@adoptsphere.local",
      name: "AdoptSphere Admin",
      role: "ADMIN",
    },
  });

  // -- Breed programs: 10 puppies each --------------------------------------
  await seedPuppies();

  console.log("Seed complete.");
}

/**
 * Seeds the four breed programs — ten puppies each, every one with six photos
 * and a hover-preview video. Slugs are `<breed>-<name>` so they never collide
 * with the rescue dogs seeded above.
 */
async function seedPuppies() {
  let created = 0;

  for (const program of BREED_PROGRAMS) {
    for (const [index, pup] of program.puppies.entries()) {
      const slug = `${program.slug}-${pup.name.toLowerCase()}`;

      const pet = await db.pet.upsert({
        where: { slug },
        update: {
          name: pup.name,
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
          status: pup.status,
          adoptionFeeCents: pup.priceCents,
        },
        create: {
          slug,
          name: pup.name,
          species: "DOG",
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
          isHouseTrained: false,
          status: pup.status,
          intakeSource: "BORN_IN_CARE",
          adoptionFeeCents: pup.priceCents,
          isSpayedNeutered: false,
          microchipId: `9851410${String(10000 + index + program.slug.length * 97).slice(0, 5)}`,
          shelterCity: "Waxhaw",
          shelterState: "NC",
          shelterZip: "28173",
        },
      });

      await db.petMedia.deleteMany({ where: { petId: pet.id } });

      const photos = photosForPuppy(program, index);
      for (const [i, url] of photos.entries()) {
        await db.petMedia.create({
          data: {
            petId: pet.id,
            url,
            type: "PHOTO",
            altText: `${pup.name}, a ${pup.color.toLowerCase()} ${program.breed} puppy`,
            isPrimary: i === 0,
            sortOrder: i,
          },
        });
      }

      // The hover preview on the card, and the play button in the gallery.
      await db.petMedia.create({
        data: {
          petId: pet.id,
          url: videoForPuppy(program, index),
          type: "VIDEO",
          altText: `Video of ${pup.name} playing`,
          isPrimary: false,
          sortOrder: photos.length,
        },
      });

      created++;
    }
  }

  console.log(`Seeded ${created} puppies across ${BREED_PROGRAMS.length} breeds.`);
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await db.$disconnect();
  });
