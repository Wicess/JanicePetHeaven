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
import { Reveal } from "@/components/motion/reveal";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Adopt a dog in the United States",
  description:
    "Search adoptable dogs across the U.S., apply in minutes, and meet your match in person or by video. Foster, volunteer, donate, or shop supplies that fund rescue.",
  alternates: { canonical: "/" },
  openGraph: {
    title: "AdoptSphere — Adopt a dog in the United States",
    description:
      "Search every adoptable dog in our network. Apply in minutes, meet in person or by video, and bring them home.",
    url: "/",
    type: "website",
    locale: "en_US",
  },
};

export default async function Home() {
  const user = await getSession();
  const [pets, petCount, posts, products, productCount] = await Promise.all([
    db.pet.findMany({
      where: { status: "AVAILABLE" },
      include: {
        media: {
          where: { isPrimary: true },
          take: 1,
        },
      },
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
              petId: { in: pets.map((p) => p.id) },
            },
            select: { petId: true },
          })
        ).map((s) => s.petId),
      )
    : new Set<string>();

  const allPetCards = pets.map((pet) => ({
    id: pet.id,
    slug: pet.slug,
    name: pet.name,
    breedPrimary: pet.breedPrimary,
    breedSecondary: pet.breedSecondary,
    ageMonths: pet.ageMonths,
    size: pet.size,
    adoptionFeeCents: pet.adoptionFeeCents,
    isHouseTrained: pet.isHouseTrained,
    shelterCity: pet.shelterCity,
    shelterState: pet.shelterState,
    primaryPhoto: pet.media[0]
      ? { url: pet.media[0].url, altText: pet.media[0].altText }
      : null,
    isSaved: savedIds.has(pet.id),
  }));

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
        <DonateCta />
      </Reveal>
    </main>
  );
}
