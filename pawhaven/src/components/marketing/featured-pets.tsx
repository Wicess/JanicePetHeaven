import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { PetCard, type PetCardData } from "@/components/marketing/pet-card";

export function FeaturedPets({ pets }: { pets: PetCardData[] }) {
  return (
    <section className="border-t border-ink/10 bg-cream-50/60">
      <div className="container py-20 md:py-28">
        <div className="flex flex-col gap-6 md:flex-row md:items-end md:justify-between">
          <div>
            <span className="text-xs uppercase tracking-[0.18em] text-ink-muted">
              Looking for a home
            </span>
            <h2 className="mt-3 max-w-2xl font-display text-4xl leading-[0.95] tracking-tight md:text-6xl">
              Featured friends, this week.
            </h2>
          </div>
          <Link
            href="/adopt"
            className="inline-flex items-center gap-1 text-sm font-medium text-ink underline-offset-4 hover:underline"
          >
            See all available dogs <ArrowRight className="h-4 w-4" />
          </Link>
        </div>

        <div className="mt-12 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {pets.map((pet) => (
            <PetCard key={pet.slug} pet={pet} />
          ))}
        </div>
      </div>
    </section>
  );
}
