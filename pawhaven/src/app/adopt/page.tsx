import Link from "next/link";
import type { Metadata } from "next";
import { db } from "@/lib/db";
import { getSession } from "@/lib/auth";
import {
  parseFilters,
  buildWhere,
  buildOrderBy,
  activeFilterCount,
  PAGE_SIZE,
} from "@/lib/pet-filters";
import { PetCard } from "@/components/marketing/pet-card";
import { PetFiltersPanel } from "@/components/marketing/pet-filters-panel";
import { ActiveFilters } from "@/components/marketing/active-filters";
import { SortSelect } from "@/components/marketing/sort-select";
import { Pagination } from "@/components/marketing/pagination";
import { MobileFilters } from "@/components/marketing/mobile-filters";
import { Button } from "@/components/ui/button";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Adopt a dog near you · United States",
  description:
    "Browse every adoptable dog in the AdoptSphere network across the United States. Filter by breed, size, age, energy, compatibility, and ZIP code.",
  alternates: { canonical: "/adopt" },
  openGraph: {
    title: "Adopt a dog near you · United States",
    description:
      "Search adoptable dogs in the U.S., filter by ZIP code, and apply online.",
    url: "/adopt",
    type: "website",
  },
};

interface AdoptPageProps {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}

export default async function AdoptPage({ searchParams }: AdoptPageProps) {
  const sp = await searchParams;
  const filters = parseFilters(sp);
  const where = buildWhere(filters);
  const orderBy = buildOrderBy(filters.sort);

  const [user, [pets, total]] = await Promise.all([
    getSession(),
    Promise.all([
      db.pet.findMany({
        where,
        orderBy,
        include: { media: { where: { isPrimary: true }, take: 1 } },
        skip: (filters.page - 1) * PAGE_SIZE,
        take: PAGE_SIZE,
      }),
      db.pet.count({ where }),
    ]),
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

  const totalPages = Math.max(1, Math.ceil(total / PAGE_SIZE));
  const active = activeFilterCount(filters);

  const buildPageHref = (page: number) => {
    const params = new URLSearchParams();
    Object.entries(sp).forEach(([k, v]) => {
      if (v == null) return;
      if (Array.isArray(v)) v.forEach((vv) => params.append(k, vv));
      else params.set(k, v);
    });
    if (page <= 1) params.delete("page");
    else params.set("page", String(page));
    const qs = params.toString();
    return qs ? `/adopt?${qs}` : "/adopt";
  };

  const petCards = pets.map((pet) => ({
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

  return (
    <main className="grain flex-1">
      <header className="border-b border-ink/10">
        <div className="container py-10 md:py-16">
          <span className="text-xs uppercase tracking-[0.18em] text-ink-muted">
            Adopt
          </span>
          <h1 className="mt-3 max-w-3xl font-display text-[clamp(2.25rem,7vw,5.5rem)] leading-[0.95] tracking-tight">
            Every dog with us is{" "}
            <em className="italic text-terracotta">looking for someone.</em>
          </h1>
          <p className="mt-4 max-w-2xl text-base text-ink-muted sm:text-lg">
            {total === 0
              ? "No matches with these filters yet — try broadening them, or save the search and we'll let you know."
              : `${total} ${total === 1 ? "dog" : "dogs"} ready to meet you across our network.`}
          </p>
        </div>
      </header>

      <section className="container py-8 md:py-14">
        <div className="grid gap-10 lg:grid-cols-[280px_1fr] lg:gap-14">
          {/* Desktop sidebar */}
          <aside className="sticky top-24 hidden h-fit lg:block">
            <PetFiltersPanel filters={filters} totalCount={total} />
          </aside>

          <div>
            <div className="flex flex-wrap items-center justify-between gap-4">
              <div className="flex items-center gap-3">
                <MobileFilters
                  filters={filters}
                  totalCount={total}
                  activeCount={active}
                />
                <p className="text-sm text-ink-muted">
                  {total} {total === 1 ? "result" : "results"}
                </p>
              </div>
              <SortSelect value={filters.sort} />
            </div>

            <div className="mt-6">
              <ActiveFilters filters={filters} />
            </div>

            {pets.length === 0 ? (
              <EmptyState />
            ) : (
              <>
                <ul className="mt-6 grid grid-cols-2 gap-3 sm:gap-4 md:gap-6 xl:grid-cols-3">
                  {petCards.map((pet) => (
                    <li key={pet.slug}>
                      <PetCard pet={pet} />
                    </li>
                  ))}
                </ul>

                <div className="mt-12">
                  <Pagination
                    page={filters.page}
                    totalPages={totalPages}
                    buildHref={buildPageHref}
                  />
                </div>
              </>
            )}
          </div>
        </div>
      </section>
    </main>
  );
}

function EmptyState() {
  return (
    <div className="mt-10 rounded-3xl border border-dashed border-ink/15 bg-cream-50 p-10 text-center md:p-16">
      <p className="font-display text-3xl tracking-tight md:text-4xl">
        No dogs match those filters yet.
      </p>
      <p className="mt-3 text-ink-muted">
        Try clearing a couple, or save the search and we&apos;ll email you when
        a new dog fits.
      </p>
      <div className="mt-6 flex flex-wrap justify-center gap-3">
        <Link href="/adopt">
          <Button variant="outline">Clear all filters</Button>
        </Link>
        <Link href="/foster">
          <Button variant="ghost">Become a foster</Button>
        </Link>
      </div>
    </div>
  );
}
