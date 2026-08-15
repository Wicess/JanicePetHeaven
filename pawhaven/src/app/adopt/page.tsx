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
import { VerificationBar } from "@/components/marketing/verification-bar";
import { cn } from "@/lib/utils";
import { BREED_PROGRAMS } from "@/lib/breed-programs";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Available puppies · French Bulldog, Golden Retriever, Labrador & German Shepherd",
  description:
    "Every puppy we have available right now, across our four breed programs. Both parents health tested, full vet records published, and an information pack you can request in two minutes.",
  alternates: { canonical: "/adopt" },
  openGraph: {
    title: "Available puppies · French Bulldog, Golden Retriever, Labrador & German Shepherd",
    description:
      "Browse available puppies, see every health record, and request the full information pack by email.",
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
        // All media, so the card can show the hover video and the photo count.
        include: { media: { orderBy: { sortOrder: "asc" } } },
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

  const petCards = pets.map((pet) => {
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
    <main className="grain flex-1">
      <VerificationBar />

      <header className="border-b border-ink/10">
        <div className="container py-10 md:py-16">
          <span className="text-xs font-bold uppercase tracking-[0.2em] text-ink-muted">
            Available puppies
          </span>
          <h1 className="mt-3 max-w-3xl font-display text-[clamp(2.25rem,7vw,5.5rem)] leading-[0.95] tracking-tight">
            Four breeds. Every parent{" "}
            <em className="italic text-terracotta">health tested.</em>
          </h1>
          <p className="mt-4 max-w-2xl text-base text-ink-muted sm:text-lg">
            {total === 0
              ? "No matches with these filters yet — try broadening them, or save the search and we'll email you when one fits."
              : `${total} ${total === 1 ? "puppy" : "puppies"} listed with full health records, dated photos, and an information pack you can request in two minutes.`}
          </p>
        </div>
      </header>

      <BreedCategoryStrip active={typeof sp.q === "string" ? sp.q : undefined} />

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

/**
 * The four breed programs, as a filter strip. Each links through the existing
 * `q` filter rather than introducing a new query param, so it composes with
 * every other filter already on the page.
 */
function BreedCategoryStrip({ active }: { active?: string }) {
  return (
    <nav
      aria-label="Browse by breed"
      className="border-b border-ink/10 bg-cream-50/60"
    >
      <div className="container flex gap-2 overflow-x-auto py-4 md:gap-3">
        <Link
          href="/adopt"
          className={cn(
            "flex-shrink-0 rounded-full border px-4 py-2 text-sm font-medium transition",
            !active
              ? "border-ink bg-ink text-cream-50"
              : "border-ink/15 text-ink-muted hover:border-ink/40 hover:text-ink",
          )}
        >
          All breeds
        </Link>
        {BREED_PROGRAMS.map((program) => {
          const isActive = active === program.breed;
          return (
            <Link
              key={program.slug}
              href={`/adopt?q=${encodeURIComponent(program.breed)}`}
              className={cn(
                "flex-shrink-0 rounded-full border px-4 py-2 text-sm font-medium transition",
                isActive
                  ? "border-ink bg-ink text-cream-50"
                  : "border-ink/15 text-ink-muted hover:border-ink/40 hover:text-ink",
              )}
            >
              {program.label}
            </Link>
          );
        })}
      </div>
    </nav>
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
