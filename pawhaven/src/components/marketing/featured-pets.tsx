import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { PetCard, type PetCardData } from "@/components/marketing/pet-card";

export function FeaturedPets({ pets }: { pets: PetCardData[] }) {
  return (
    <section className="border-t border-ink/10">
      <div className="container py-16 md:py-24">
        <div className="flex flex-wrap items-end justify-between gap-6">
          <div>
            <span className="text-xs uppercase tracking-[0.18em] text-ink-muted">
              Looking for a home
            </span>
            <h2 className="mt-2 max-w-2xl font-display text-4xl leading-[1] tracking-tight md:text-5xl">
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

        <ul className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {pets.map((pet) => (
            <li key={pet.slug}>
              <PetCard pet={pet} />
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
