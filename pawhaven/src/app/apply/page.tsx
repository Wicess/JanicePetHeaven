import Link from "next/link";
import type { Metadata } from "next";
import { ArrowRight, ClipboardList, Search } from "lucide-react";
import { db } from "@/lib/db";
import { getSession } from "@/lib/auth";
import { Button } from "@/components/ui/button";
import { PetCard } from "@/components/marketing/pet-card";

export const metadata: Metadata = {
  title: "Apply to adopt",
  description:
    "Find a dog, then submit a multi-step application that takes most people under 10 minutes.",
};

export const dynamic = "force-dynamic";

export default async function ApplyLandingPage() {
  const user = await getSession();

  const pets = await db.pet.findMany({
    where: { status: "AVAILABLE" },
    // All media, matching /adopt — the card needs the hover video and the
    // photo count, and a primary-only query silently switches both off.
    include: { media: { orderBy: { sortOrder: "asc" } } },
    orderBy: { createdAt: "desc" },
    take: 4,
  });

  // Without this the save button rendered "unsaved" for dogs the visitor had
  // already saved, and clicking it looked like it had done nothing.
  const savedIds = user
    ? new Set(
        (
          await db.savedPet.findMany({
            where: { userId: user.id, petId: { in: pets.map((p) => p.id) } },
            select: { petId: true },
          })
        ).map((s) => s.petId),
      )
    : new Set<string>();

  const cards = pets.map((pet) => {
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

  return (
    <main className="flex-1">
      <header className="border-b border-ink/10 bg-cream-100">
        <div className="container py-14 md:py-20">
          <span className="inline-flex items-center gap-2 rounded-full border border-ink/10 bg-cream-50 px-3 py-1 text-xs uppercase tracking-[0.18em] text-ink-muted">
            <ClipboardList className="h-3.5 w-3.5" />
            Apply
          </span>
          <h1 className="mt-5 max-w-3xl font-display text-[clamp(2.5rem,6vw,5rem)] leading-[0.95] tracking-tight">
            Pick a dog, then{" "}
            <em className="italic text-terracotta">apply.</em>
          </h1>
          <p className="mt-5 max-w-2xl text-lg text-ink-muted">
            Applications are tied to a specific dog, so we know who you&apos;re
            interested in. Browse the available dogs below, click into a
            profile, and tap <span className="font-medium text-ink">Apply
            to adopt</span> — the form takes most people under 10 minutes,
            and your answers save automatically as you go.
          </p>
          <div className="mt-8 flex flex-wrap gap-3">
            <Link href="/adopt">
              <Button size="lg">
                <Search className="h-4 w-4" />
                Browse all dogs
              </Button>
            </Link>
            <Link href="/adoption-process">
              <Button size="lg" variant="outline">
                See how adoption works
              </Button>
            </Link>
          </div>
        </div>
      </header>

      <section className="container py-14 md:py-20">
        <div className="flex items-end justify-between gap-4">
          <h2 className="font-display text-3xl tracking-tight md:text-4xl">
            Newest arrivals
          </h2>
          <Link
            href="/adopt"
            className="inline-flex items-center gap-1 text-sm font-medium text-ink underline-offset-4 hover:underline"
          >
            See all <ArrowRight className="h-4 w-4" />
          </Link>
        </div>
        <ul className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {cards.map((p) => (
            <li key={p.slug}>
              <PetCard pet={p} />
            </li>
          ))}
        </ul>
      </section>
    </main>
  );
}
