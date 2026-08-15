import type { Metadata } from "next";
import { db } from "@/lib/db";
import { getSession } from "@/lib/auth";
import { Hero } from "@/components/marketing/hero";
import { CategoryGrid } from "@/components/marketing/category-grid";
import { FeaturedPets } from "@/components/marketing/featured-pets";
import { ImpactStrip } from "@/components/marketing/impact-strip";
import { ShopGrid } from "@/components/marketing/shop-grid";
import { EditorialGrid } from "@/components/marketing/editorial-grid";
import { DonateCta } from "@/components/marketing/donate-cta";
import { KENNEL } from "@/lib/kennel";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Adopt a dog in the United States",
  description:
    "A licensed breeder of French Bulldogs, Golden Retrievers, Labrador Retrievers and German Shepherds. Every parent health tested, every claim on this site verifiable, and the honest downsides of each breed published before you ever pay a deposit.",
  alternates: { canonical: "/" },
  openGraph: {
    title: `${KENNEL.name} — health-tested puppies from a licensed ${KENNEL.postal.addressRegion} breeder`,
    description:
      "Four health-tested breed programs. Meet any puppy on video before you commit, and read the parts other sites leave out.",
    url: "/",
    type: "website",
    locale: "en_US",
  },
};

export default async function Home() {
  const user = await getSession();
  const [pets, petCount, posts, products] = await Promise.all([
    db.pet.findMany({
      where: { status: "AVAILABLE" },
      // All media, not just the primary photo — the card needs the hover video
      // and the photo count too, and fetching one row silently disabled both.
      // Kept identical to the /adopt query so the two grids cannot diverge.
      include: { media: { orderBy: { sortOrder: "asc" } } },
      orderBy: { createdAt: "desc" },
      take: 7,
    }),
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
      take: 4,
    }),
  ]);

  const savedIds = user
    ? new Set(
        (
          await db.savedPet.findMany({
            where: {
              userId: user.id,
              petId: { in: pets.map((p) => p.id) },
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
  const allPetCards = pets.map((pet) => {
    const photos = pet.media.filter((m) => m.type === "PHOTO");
    const primary = photos.find((m) => m.isPrimary) ?? photos[0];
    const video = pet.media.find((m) => m.type === "VIDEO");

    return {
      id: pet.id,
      slug: pet.slug,
      name: pet.name,
      breedPrimary: pet.breedPrimary,
      breedSecondary: pet.breedSecondary,
      ageMonths: pet.ageMonths,
      size: pet.size,
      isHouseTrained: pet.isHouseTrained,
      shelterCity: pet.shelterCity,
      shelterState: pet.shelterState,
      status: pet.status,
      primaryPhoto: primary
        ? { url: primary.url, altText: primary.altText }
        : null,
      videoUrl: video?.url ?? null,
      photoCount: photos.length,
      isSaved: savedIds.has(pet.id),
    };
  });

  const heroDeck = allPetCards.slice(0, 3);
  const petCards = allPetCards.slice(3, 7);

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

  const stats = [
    { value: "1,284", label: "Adoptions", hint: "since 2021" },
    { value: "92%", label: "Stay rate", hint: "after one year" },
    { value: "176", label: "Active fosters", hint: "across Texas" },
    { value: "$0", label: "Returns fee", hint: "always" },
  ];

  return (
    <main className="flex-1">
      <Hero petCount={petCount} deckPets={heroDeck} />
      <CategoryGrid />
      <FeaturedPets pets={petCards} />
      <ImpactStrip stats={stats} />
      <ShopGrid products={productCards} />
      <EditorialGrid posts={editorialPosts} />
      <DonateCta />
    </main>
  );
}
