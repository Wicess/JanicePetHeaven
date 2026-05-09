import Link from "next/link";
import type { Metadata } from "next";
import { ArrowRight, ClipboardList, Search } from "lucide-react";
import { db } from "@/lib/db";
import { Button } from "@/components/ui/button";
import { PetCard } from "@/components/marketing/pet-card";

export const metadata: Metadata = {
  title: "Apply to adopt",
  description:
    "Find a dog, then submit a multi-step application that takes most people under 10 minutes.",
};

export const dynamic = "force-dynamic";

export default async function ApplyLandingPage() {
  const pets = await db.pet.findMany({
    where: { status: "AVAILABLE" },
    include: { media: { where: { isPrimary: true }, take: 1 } },
    orderBy: { createdAt: "desc" },
    take: 4,
  });

  const cards = pets.map((pet) => ({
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
  }));

  return (
    <main className="flex-1">
      <header className="border-b border-ink/10 bg-cream-100">
        <div className="container py-10 md:py-14">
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

      <section className="container py-10 md:py-14">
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
