import type { Metadata } from "next";
import { getBreedLooks, getBreedStats } from "@/lib/breed-stats";
import { BREED_PROGRAMS } from "@/lib/breed-programs";
import { refreshBreedPrograms } from "@/lib/breed-programs-store";
import { homeDescription, overall } from "@/lib/seo-copy";
import { db } from "@/lib/db";
import { KENNEL, isKennelPlaceholder } from "@/lib/kennel";
import { getSession } from "@/lib/auth";
import { Hero } from "@/components/marketing/hero";
import { CategoryGrid } from "@/components/marketing/category-grid";
import { FeaturedPets } from "@/components/marketing/featured-pets";
import { ImpactStrip } from "@/components/marketing/impact-strip";
import { ShopGrid } from "@/components/marketing/shop-grid";
import { EditorialGrid } from "@/components/marketing/editorial-grid";
import { DeliveryCta } from "@/components/marketing/delivery-cta";
import { HomeFaq } from "@/components/marketing/home-faq";
import { Reveal } from "@/components/motion/reveal";
import { petPhotoAlt } from "@/lib/photo-alt";

export const dynamic = "force-dynamic";

/* No brand (nobody searches it yet): the three breeds as buyers type them,
   with "Mini Poodle" because the stock is mostly Miniature. The description
   is written from live stock (src/lib/seo-copy.ts). */
const HOME_TITLE = "French Bulldog, Cavapoo, Poodle & Dachshund Puppies for Sale";

export async function generateMetadata(): Promise<Metadata> {
  await refreshBreedPrograms();
  const [stats, ...looks] = await Promise.all([
    getBreedStats(),
    ...BREED_PROGRAMS.map((b) => getBreedLooks(b.breed)),
  ]);
  const byBreed = new Map(BREED_PROGRAMS.map((b, i) => [b.breed, looks[i]]));
  const description = homeDescription(byBreed, overall(stats));
  return {
    title: { absolute: HOME_TITLE },
    description,
    alternates: { canonical: "/" },
    openGraph: {
      title: HOME_TITLE,
      description,
      url: "/",
      type: "website",
      locale: "en_US",
    },
  };
}

export default async function Home() {
  const user = await getSession();
  await refreshBreedPrograms();
  const [perBreed, petCount, posts, products, productCount] = await Promise.all([
    /* The newest two of each breed, so the hero and the grid can show every
       program instead of whichever breed was uploaded last. All media, not
       just the primary photo: the card needs the hover video and photo count,
       kept identical to the /adopt query so the two grids cannot diverge. */
    Promise.all(
      BREED_PROGRAMS.map((b) =>
        db.pet.findMany({
          where: { status: "AVAILABLE", breedPrimary: b.breed },
          include: { media: { orderBy: { sortOrder: "asc" } } },
          orderBy: { createdAt: "desc" },
          take: 2,
        }),
      ),
    ),
    db.pet.count({ where: { status: "AVAILABLE" } }),
    db.blogPost.findMany({
      where: { status: "PUBLISHED" },
      include: { category: true },
      orderBy: { publishedAt: "desc" },
      take: 4,
    }),
    db.product.findMany({
      where: { isActive: true },
      include: { category: true },
      orderBy: [{ isFeatured: "desc" }, { createdAt: "desc" }],
      take: 12,
    }),
    db.product.count({ where: { isActive: true } }),
  ]);

  const savedIds = user
    ? new Set(
        (
          await db.savedPet.findMany({
            where: {
              userId: user.id,
              petId: { in: perBreed.flat().map((p) => p.id) },
            },
            select: { petId: true },
          })
        ).map((s) => s.petId),
      )
    : new Set<string>();

  /*
   * Mirrors the mapping in /adopt exactly. `PetCard` renders the status badge,
   * the hover video and the photo count behind optional-field guards, so a
   * missing field does not error — the feature just quietly disappears. That is
   * why these two grids drifted apart without anything breaking.
   */
  const toCard = (pet: (typeof perBreed)[number][number]) => {
    const photos = pet.media.filter((m) => m.type === "PHOTO");
    const primary = photos.find((m) => m.isPrimary) ?? photos[0];
    const video = pet.media.find((m) => m.type === "VIDEO");

    return {
      id: pet.id,
      slug: pet.slug,
      name: pet.name,
      breedPrimary: pet.breedPrimary,
      breedSecondary: pet.breedSecondary,
      color: pet.color,
      ageMonths: pet.ageMonths,
      size: pet.size,
      isHouseTrained: pet.isHouseTrained,
      shelterCity: pet.shelterCity,
      shelterState: pet.shelterState,
      status: pet.status,
      primaryPhoto: primary
        ? { url: primary.url, altText: petPhotoAlt(pet) }
        : null,
      videoUrl: video?.url ?? null,
      photoCount: photos.length,
      isSaved: savedIds.has(pet.id),
    };
  };

  /* Hero: three different breeds, rotating daily which three. Grid: one of
     each breed, never repeating a hero puppy (falls back to it only when a
     breed has a single listing). */
  const cardsByBreed = perBreed.filter((l) => l.length > 0).map((l) => l.map(toCard));
  const start = cardsByBreed.length ? Math.floor(Date.now() / 86_400_000) % cardsByBreed.length : 0;
  const rotated = [...cardsByBreed.slice(start), ...cardsByBreed.slice(0, start)];
  const heroDeck = rotated.slice(0, 3).map((l) => l[0]);
  const heroIds = new Set(heroDeck.map((c) => c.id));
  const petCards = cardsByBreed.map((l) => l.find((c) => !heroIds.has(c.id)) ?? l[0]);
  // Phones: the rail mixes every breed, newest of each first.
  const allPetCards = [...cardsByBreed.map((l) => l[0]), ...cardsByBreed.flatMap((l) => l.slice(1))];

  const editorialPosts = posts.map((p) => ({
    slug: p.slug,
    title: p.title,
    excerpt: p.excerpt,
    coverImage: p.coverImage,
    readingTimeMin: p.readingTimeMin,
    publishedAt: p.publishedAt,
    category: p.category
      ? { name: p.category.name, slug: p.category.slug }
      : null,
  }));

  const productCards = products.map((p) => ({
    slug: p.slug,
    name: p.name,
    shortDescription: p.shortDescription,
    basePriceCents: p.basePriceCents,
    images: p.images,
    videoUrl: p.videoUrl,
    isFeatured: p.isFeatured,
    category: p.category
      ? { name: p.category.name, slug: p.category.slug }
      : null,
  }));

  /* True numbers only. The previous figures ("1,284 adoptions", "176 active
     fosters across Texas") were invented for a rescue that does not exist. */
  const stats = [
    { value: String(petCount), label: "Puppies available", hint: "right now" },
    { value: String(BREED_PROGRAMS.length), label: "Breeds", hint: BREED_PROGRAMS.map((b) => b.label).join(" · ") },
    { value: "50", label: "States we deliver to", hint: "by ground or flight nanny" },
    { value: "2 yr", label: "Genetic guarantee", hint: "plus lifetime take-back" },
  ];

  return (
    <main className="flex-1">
      <Hero
        petCount={petCount}
        breedCount={BREED_PROGRAMS.length}
        deckPets={heroDeck}
        railPets={allPetCards}
        licensed={!isKennelPlaceholder("usdaLicence")}
        location={{
          city: KENNEL.postal.addressLocality,
          region: KENNEL.postal.addressRegion,
        }}
      />
      <Reveal y={32} amount={0.15}>
        <CategoryGrid />
      </Reveal>
      <Reveal y={32} amount={0.15}>
        <FeaturedPets pets={petCards} />
      </Reveal>
      <Reveal y={32} amount={0.15}>
        <ImpactStrip stats={stats} />
      </Reveal>
      <Reveal y={32} amount={0.15}>
        <ShopGrid products={productCards} totalCount={productCount} />
      </Reveal>
      <Reveal y={32} amount={0.15}>
        <EditorialGrid posts={editorialPosts} />
      </Reveal>
      <Reveal y={32} amount={0.15}>
        <HomeFaq />
      </Reveal>
      <Reveal y={32} amount={0.15}>
        <DeliveryCta />
      </Reveal>
    </main>
  );
}
