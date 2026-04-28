import { PrismaClient, type Prisma } from "@prisma/client";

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
        url: "https://images.unsplash.com/photo-1583511655857-d19b40a7a54e?auto=format&fit=crop&w=1400&q=80",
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
        url: "https://images.unsplash.com/photo-1552053831-71594a27632d?auto=format&fit=crop&w=1400&q=80",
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
        url: "https://images.unsplash.com/photo-1568572933382-74d440642117?auto=format&fit=crop&w=1400&q=80",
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
        url: "https://images.unsplash.com/photo-1583337130417-3346a1be7dee?auto=format&fit=crop&w=1400&q=80",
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
        url: "https://images.unsplash.com/photo-1561037404-61cd46aa615b?auto=format&fit=crop&w=1400&q=80",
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
        url: "https://images.unsplash.com/photo-1505628346881-b72b27e84530?auto=format&fit=crop&w=1400&q=80",
        alt: "Beagle outdoors with ears flopping",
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
      "https://images.unsplash.com/photo-1450778869180-41d0601e046e?auto=format&fit=crop&w=1400&q=80",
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
      "https://images.unsplash.com/photo-1601758228041-f3b2795255f1?auto=format&fit=crop&w=1400&q=80",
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
      "https://images.unsplash.com/photo-1587300003388-59208cc962cb?auto=format&fit=crop&w=1400&q=80",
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
      "https://images.unsplash.com/photo-1601758174039-c3b21abe3a48?auto=format&fit=crop&w=1400&q=80",
    readingTimeMin: 5,
    tags: ["training", "leash"],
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
      update: {},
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
          "https://images.unsplash.com/photo-1601758228041-f3b2795255f1?auto=format&fit=crop&w=1200&q=80",
        ],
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
      update: {},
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
          "https://images.unsplash.com/photo-1601758228041-f3b2795255f1?auto=format&fit=crop&w=1200&q=80",
        ],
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
      update: {},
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
          "https://images.unsplash.com/photo-1601758174039-c3b21abe3a48?auto=format&fit=crop&w=1200&q=80",
        ],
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
      update: {},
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
          "https://images.unsplash.com/photo-1583511655857-d19b40a7a54e?auto=format&fit=crop&w=1200&q=80",
        ],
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
      update: {},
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
          "https://images.unsplash.com/photo-1591946614720-90a587da4a36?auto=format&fit=crop&w=1200&q=80",
        ],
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
        "https://images.unsplash.com/photo-1450778869180-41d0601e046e?auto=format&fit=crop&w=1200&q=80",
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
      location: "Pawhaven HQ, Austin TX",
      capacity: 60,
      type: "FUNDRAISER",
      isPublished: true,
      coverImage:
        "https://images.unsplash.com/photo-1601758228041-f3b2795255f1?auto=format&fit=crop&w=1200&q=80",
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
        "https://images.unsplash.com/photo-1576201836106-db1758fd1c97?auto=format&fit=crop&w=1200&q=80",
    },
  });

  // -- Admin user -----------------------------------------------------------
  await db.user.upsert({
    where: { email: "admin@pawhaven.local" },
    update: { role: "ADMIN", name: "Pawhaven Admin" },
    create: {
      email: "admin@pawhaven.local",
      name: "Pawhaven Admin",
      role: "ADMIN",
    },
  });

  console.log("Seed complete.");
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await db.$disconnect();
  });
