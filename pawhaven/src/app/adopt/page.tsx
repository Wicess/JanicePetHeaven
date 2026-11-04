import Link from "next/link";
import type { Metadata } from "next";
import { db } from "@/lib/db";
import { petPath } from "@/lib/pet-path";
import { getBreedStats } from "@/lib/breed-stats";
import { clampDescription, fromPrice, overall } from "@/lib/seo-copy";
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
import { SITE, breadcrumbJsonLd } from "@/lib/seo";
import { JsonLd } from "@/components/seo/json-ld";
import { petPhotoAlt } from "@/lib/photo-alt";

export const dynamic = "force-dynamic";

const ADOPT_TITLE = "Puppies for Sale Now: French Bulldogs, Cavapoos & Poodles";

export async function generateMetadata({
  searchParams,
}: AdoptPageProps): Promise<Metadata> {
  const sp = await searchParams;
  const page = Number(typeof sp.page === "string" ? sp.page : 1) || 1;
  const stats = await getBreedStats();
  const all = overall(stats);
  const from = fromPrice(all);
  const description = clampDescription(
    `${all ? `${all.count} ` : ""}French Bulldog, Cavapoo and Poodle puppies for sale${from ? ` ${from}` : ""}. ` +
      `Adopt yours from our home-raised litters, delivered to all 50 states.`,
  );
  /* Page 2+ is self-canonical, so the puppies on it stay discoverable;
     filtered and sorted views fold into the unfiltered list. */
  const canonical = page > 1 ? `/adopt?page=${page}` : "/adopt";
  return {
    title: { absolute: page > 1 ? `${ADOPT_TITLE} (Page ${page})` : ADOPT_TITLE },
    description: page > 1 ? clampDescription(`Page ${page}. ${description}`) : description,
    alternates: { canonical },
    openGraph: {
      title: ADOPT_TITLE,
      description,
      url: "/adopt",
      type: "website",
      // Own openGraph block drops the inherited site card; restore it.
      images: ["/opengraph-image"],
    },
  };
}

interface AdoptPageProps {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}

export default async function AdoptPage({ searchParams }: AdoptPageProps) {
  const sp = await searchParams;
  const filters = parseFilters(sp);
  const where = buildWhere(filters);
  const orderBy = buildOrderBy(filters.sort);

  const [user, [pets, total], breedGroups] = await Promise.all([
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
    /* The categories are whatever is actually in stock, counted. The strip
       used to map over BREED_PROGRAMS — four hard-coded marketing breeds — so
       it advertised Labrador, Golden Retriever and German Shepherd, which
       return nothing, while Cavapoo and Poodle (62% of the catalogue) had no
       chip at all. Reading it from the pets means it can never drift again. */
    db.pet.groupBy({
      by: ["breedPrimary"],
      where: { status: "AVAILABLE" },
      _count: { _all: true },
      orderBy: { _count: { id: "desc" } },
    }),
  ]);

  const categories = breedGroups
    .filter((g): g is typeof g & { breedPrimary: string } => Boolean(g.breedPrimary))
    .map((g) => ({ breed: g.breedPrimary, count: g._count._all }));
  /* `total` is the filtered count, so it cannot label the "All breeds" chip —
     that has to say how many there are with no filter applied. */
  const availableTotal = categories.reduce((n, c) => n + c.count, 0);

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
  });

  const itemListLd = {
    "@context": "https://schema.org",
    "@type": "ItemList",
    name: "Puppies for sale",
    numberOfItems: total,
    itemListElement: petCards.map((p, i) => ({
      "@type": "ListItem",
      position: (filters.page - 1) * PAGE_SIZE + i + 1,
      url: `${SITE.url}${petPath(p)}`,
      name: `${p.name} — ${p.breedPrimary ?? "puppy"} puppy for sale`,
    })),
  };

  return (
    <main className="grain flex-1">
      <JsonLd id="puppies" data={itemListLd} />
      <JsonLd
        id="breadcrumbs"
        data={breadcrumbJsonLd([
          { name: "Home", url: SITE.url },
          { name: "Puppies for sale", url: `${SITE.url}/adopt` },
        ])}
      />
      <VerificationBar />

      {/* Compact below lg so the first row of puppies is on a phone's first
          screen; the supporting paragraph only appears with room for it. */}
      <header className="border-b border-ink/10">
        <div className="container py-6 md:py-10 lg:py-16">
          <span className="text-[11px] font-bold uppercase tracking-[0.2em] text-ink-muted md:text-xs">
            Available puppies
          </span>
          <h1 className="mt-2 max-w-3xl font-display text-[clamp(1.75rem,6.5vw,5.5rem)] leading-[0.98] tracking-tight md:mt-3 lg:leading-[0.95]">
            Puppies for sale.{" "}
            <span className="block">
              Every parent{" "}
              <em className="italic text-terracotta">health tested.</em>
            </span>
          </h1>
          <p className="mt-4 hidden max-w-2xl text-base text-ink-muted sm:text-lg lg:block">
            {total === 0
              ? "No matches with these filters yet — try broadening them, or save the search and we'll email you when one fits."
              : `${total} ${total === 1 ? "puppy" : "puppies"} listed with full health records, dated photos, and an information pack you can request in two minutes.`}
          </p>
        </div>
      </header>

      <BreedCategoryStrip
        categories={categories}
        total={availableTotal}
        active={typeof sp.q === "string" ? sp.q : undefined}
      />

      <section className="container pb-10 lg:py-14">
        <div className="grid gap-10 lg:grid-cols-[280px_1fr] lg:gap-14">
          {/* Desktop sidebar */}
          <aside className="sticky top-24 hidden h-fit lg:block">
            <PetFiltersPanel filters={filters} totalCount={total} />
          </aside>

          <div>
            {/* Below lg: one bar that sticks under the site header, so the
                filters are a tap away at any scroll depth. Breed, sort and
                active filters live inside the sheet it opens. The bleed
                (-mx/px) matches the container padding so the bar's
                background spans edge to edge. */}
            <div className="sticky top-16 z-30 -mx-5 flex items-center gap-3 border-b border-ink/10 bg-cream-100/90 px-5 py-3 backdrop-blur-md md:top-20 md:-mx-8 md:px-8 lg:static lg:mx-0 lg:flex-wrap lg:justify-between lg:gap-4 lg:border-0 lg:bg-transparent lg:p-0 lg:backdrop-blur-none">
              <MobileFilters
                filters={filters}
                totalCount={total}
                activeCount={active}
                breeds={categories}
                breedTotal={availableTotal}
              />
              <p className="shrink-0 text-sm text-ink-muted">
                {total} {total === 1 ? "puppy" : "puppies"}
              </p>
              <div className="hidden lg:block">
                <SortSelect value={filters.sort} />
              </div>
            </div>

            <div className="mt-6 hidden lg:block">
              <ActiveFilters filters={filters} />
            </div>

            {pets.length === 0 ? (
              <EmptyState />
            ) : (
              <>
                <ul className="mt-4 grid grid-cols-2 gap-3 sm:gap-4 md:gap-6 xl:grid-cols-3">
                  {petCards.map((pet) => (
                    <li key={pet.slug}>
                      <PetCard pet={pet} />
                    </li>
                  ))}
                </ul>

                <div className="mt-8">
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
 * The breed programs, as a filter strip. Each links through the existing
 * `q` filter rather than introducing a new query param, so it composes with
 * every other filter already on the page.
 */
function BreedCategoryStrip({
  categories,
  total,
  active,
}: {
  categories: { breed: string; count: number }[];
  total: number;
  active?: string;
}) {
  if (categories.length === 0) return null;

  const chip = (isActive: boolean) =>
    cn(
      "flex-shrink-0 rounded-full border px-4 py-2 text-sm font-medium transition",
      "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ink focus-visible:ring-offset-2 focus-visible:ring-offset-cream-50",
      isActive
        ? "border-ink bg-ink text-cream-50"
        : "border-ink/15 text-ink-muted hover:border-ink/40 hover:text-ink",
    );

  /* The count rides inside the chip in the system's mono, so a visitor can see
     where the puppies actually are before spending a click to find out. */
  const Count = ({ n, on }: { n: number; on: boolean }) => (
    <span
      className={cn(
        "ml-2 font-mono text-[11px] tabular-nums",
        on ? "text-cream-50/70" : "text-ink-muted/70",
      )}
    >
      {n}
    </span>
  );

  return (
    <nav
      aria-label="Browse by breed"
      // Desktop only — below lg the same chips are in the filter sheet.
      className="hidden border-b border-ink/10 bg-cream-50/60 lg:block"
    >
      <div className="container flex gap-2 overflow-x-auto py-4 [scrollbar-width:none] md:gap-3 [&::-webkit-scrollbar]:hidden">
        <Link href="/adopt" aria-current={!active} className={chip(!active)}>
          All breeds
          <Count n={total} on={!active} />
        </Link>
        {categories.map((category) => {
          const isActive =
            active?.toLowerCase() === category.breed.toLowerCase();
          return (
            <Link
              key={category.breed}
              href={`/adopt?q=${encodeURIComponent(category.breed)}`}
              aria-current={isActive}
              className={chip(isActive)}
            >
              {category.breed}
              <Count n={category.count} on={isActive} />
            </Link>
          );
        })}
      </div>
    </nav>
  );
}

function EmptyState() {
  return (
    <div className="mt-6 rounded-2xl border border-dashed border-ink/15 bg-cream-50 p-7 text-center md:p-10">
      <p className="font-display text-2xl tracking-tight md:text-3xl">
        No dogs match those filters yet.
      </p>
      <p className="mt-2 text-sm text-ink-muted">
        Try clearing a couple, or save the search and we&apos;ll email you when
        a new dog fits.
      </p>
      <div className="mt-5 flex flex-wrap justify-center gap-3">
        <Link href="/adopt">
          <Button variant="outline" size="sm">
            Clear all filters
          </Button>
        </Link>
        {/* No match today: capture the buyer for the next litter instead of
            sending them to a rescue-era foster page. */}
        <Link href="/contact?subject=Upcoming+litters">
          <Button variant="ghost">Ask about upcoming litters</Button>
        </Link>
      </div>
    </div>
  );
}
