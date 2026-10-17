import { PetCard, type PetCardData } from "@/components/marketing/pet-card";

export function FeaturedPets({ pets }: { pets: PetCardData[] }) {
  return (
    <section className="grain relative isolate overflow-hidden border-t border-ink/10 bg-cream-50">
      {/* Soft terracotta accent — opposite corner from category-grid's teal */}
      <div
        aria-hidden
        className="pointer-events-none absolute -right-40 -top-32 h-[380px] w-[380px] rounded-full bg-terracotta/[0.08] blur-3xl"
      />

      <div className="container relative py-10 md:py-14">
        {/* Header */}
        <div>
          <span className="inline-flex items-center gap-2 font-mono text-[10px] uppercase tracking-[0.22em] text-ink-muted">
            <span className="h-px w-6 bg-terracotta-dark/60" />
            Available now
          </span>
          <h2 className="mt-2.5 max-w-2xl font-display text-3xl leading-[1] tracking-tight sm:text-4xl md:text-5xl">
            Puppies for sale this week.
          </h2>
        </div>

        {/* Grid */}
        {/* Four across from md: two across on a tablet made each photo
            ~380px wide and the grid two full screens tall. */}
        <ul className="mt-8 grid grid-cols-2 gap-3 sm:gap-4 md:grid-cols-4 md:gap-3 lg:gap-4">
          {pets.map((pet, i) => (
            <li key={pet.slug} className="relative">
              <span
                aria-hidden
                className="pointer-events-none absolute -top-2 left-3 z-10 rounded-full border border-ink/10 bg-cream-50 px-2 py-0.5 font-mono text-[9px] uppercase tracking-[0.2em] text-ink-muted shadow-sm"
              >
                {String(i + 1).padStart(2, "0")}
              </span>
              <PetCard pet={pet} />
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
