import Link from "next/link";
import Image from "next/image";
import type { Metadata } from "next";
import { ArrowRight, ArrowUpRight, Check } from "lucide-react";
import { db } from "@/lib/db";
import { homeBase } from "@/lib/kennel";
import { BREED_PROGRAMS, BREED_SOURCES } from "@/lib/breed-programs";
import { VerificationBar } from "@/components/marketing/verification-bar";
import { JsonLd } from "@/components/seo/json-ld";
import { SITE, breadcrumbJsonLd } from "@/lib/seo";
import { cn } from "@/lib/utils";
import { petPhotoAlt } from "@/lib/photo-alt";

// Cached and rebuilt at most every 5 minutes; admin edits revalidate it at once.
export const revalidate = 300;

// A function, not a constant: the location is admin-editable.
export function generateMetadata(): Metadata {
  return {
    title: { absolute: "French Bulldog, Cavapoo, Poodle & Dachshund Breeder" },
    description:
      `French Bulldogs, Cavapoos, Toy & Miniature Poodles and Dachshunds, raised at home${homeBase() ? ` in ${homeBase()}` : ""}. ` +
      `Every parent health tested; delivered to all 50 states.`,
    alternates: { canonical: "/breeds" },
  };
}

type Photo = { url: string; alt: string };

/* This page runs wider than the site's 1400px container: on large screens
   the breed photos should fill the width, not float in cream margins. */
const WIDE = "mx-auto w-full max-w-[1760px] px-5 md:px-8 lg:px-12";

/** Our own puppies, newest first — never stock photography. */
async function photosFor(breed: string, take: number): Promise<Photo[]> {
  const rows = await db.petMedia.findMany({
    where: {
      type: "PHOTO",
      isPrimary: true,
      pet: { breedPrimary: breed, status: { in: ["AVAILABLE", "PENDING"] } },
    },
    orderBy: { pet: { createdAt: "desc" } },
    take,
    select: { url: true, pet: { select: { name: true, breedPrimary: true, color: true, sex: true } } },
  });
  return rows.map((r) => ({
    url: r.url,
    alt: petPhotoAlt(r.pet),
  }));
}

const formatPrice = (cents: number) =>
  new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
    maximumFractionDigits: 0,
  }).format(cents / 100);

export default async function BreedsIndexPage() {
  const [counts, photoSets] = await Promise.all([
    // One grouped count instead of a query per breed.
    db.pet.groupBy({
      by: ["breedPrimary"],
      where: { status: "AVAILABLE" },
      _count: { _all: true },
    }),
    Promise.all(BREED_PROGRAMS.map((b) => photosFor(b.breed, 3))),
  ]);
  const availableFor = (breed: string) =>
    counts.find((c) => c.breedPrimary === breed)?._count._all ?? 0;

  const programs = BREED_PROGRAMS.map((program, i) => ({
    program,
    photos: photoSets[i],
    available: availableFor(program.breed),
  }));

  // The breed hubs as one list, so engines see the programs as a set.
  const breedsLd = {
    "@context": "https://schema.org",
    "@type": "ItemList",
    name: "Breed programs",
    numberOfItems: BREED_PROGRAMS.length,
    itemListElement: BREED_PROGRAMS.map((b, i) => ({
      "@type": "ListItem",
      position: i + 1,
      url: `${SITE.url}/breeds/${b.slug}`,
      name: `${b.breed} puppies for sale`,
    })),
  };

  return (
    <main className="grain flex-1">
      <JsonLd
        id="breeds"
        data={[
          breedsLd,
          breadcrumbJsonLd([
            { name: "Home", url: SITE.url },
            { name: "Breeds", url: `${SITE.url}/breeds` },
          ]),
        ]}
      />
      <VerificationBar />

      {/* ───────────── Header: centred title, then the breeds full-bleed ───────────── */}
      <header className="border-b border-ink/10">
        <div className={cn(WIDE, "flex flex-col items-center pb-10 pt-14 text-center md:pb-14 md:pt-20")}>
          <p className="inline-flex items-center gap-2 rounded-full border border-ink/10 bg-cream-50 px-3.5 py-1.5 text-xs font-medium text-ink-soft">
            <span aria-hidden className="h-1.5 w-1.5 rounded-full bg-teal" />
            Four breeds · Every parent health tested
          </p>

          <h1 className="mt-6 max-w-[22ch] text-balance font-display text-[clamp(2.6rem,5.4vw,6rem)] leading-[1] tracking-[-0.03em]">
            French Bulldogs, Cavapoos, Poodles &amp; Dachshunds.{" "}
            <em className="font-serif font-normal italic text-terracotta">
              Nothing hidden.
            </em>
          </h1>

          <p className="mt-5 max-w-[62ch] text-pretty text-base leading-relaxed text-ink-soft md:mt-6 md:text-lg lg:text-xl">
            Four small breeding programs, raised in our home
            {homeBase() ? ` in ${homeBase()}` : ""}. We keep
            the list short on purpose: testing every parent properly before a
            mating isn&apos;t something you can do across a dozen breeds.
          </p>
        </div>

        {/* Tall panels, one per breed, across the full width. On desktop the hovered
            panel widens; on phones they become a swipeable row. */}
        <nav aria-label="Jump to a breed" className={cn(WIDE, "pb-10 md:pb-14")}>
          <ul className="-mx-5 flex snap-x snap-mandatory gap-3 overflow-x-auto px-5 pb-2 md:mx-0 md:gap-4 md:overflow-visible md:px-0 md:pb-0">
            {programs.map(({ program, photos, available }) => (
              <li
                key={program.slug}
                className="w-[82vw] flex-none snap-center md:w-auto md:flex-1 md:transition-[flex-grow] md:duration-700 md:ease-[cubic-bezier(0.16,1,0.3,1)] md:hover:flex-[1.55] motion-reduce:transition-none"
              >
                <a
                  href={`#${program.slug}`}
                  className="group relative block h-[400px] overflow-hidden rounded-2xl bg-cream-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ink focus-visible:ring-offset-2 focus-visible:ring-offset-cream-100 md:h-[clamp(440px,52vh,640px)]"
                >
                  {photos[0] ? (
                    <Image
                      src={photos[0].url}
                      alt={photos[0].alt}
                      fill
                      priority
                      quality={85}
                      sizes="(max-width: 768px) 82vw, 40vw"
                      className="object-cover transition-transform duration-[1200ms] ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:scale-[1.04] motion-reduce:transition-none"
                    />
                  ) : null}

                  {/* Solid label card — readable on any photo without a scrim. */}
                  <div className="absolute inset-x-3 bottom-3 flex items-end justify-between gap-4 rounded-xl bg-cream-50 p-4 shadow-[0_2px_8px_-2px_rgba(17,17,15,0.18)] md:inset-x-4 md:bottom-4 md:p-5">
                    <div className="min-w-0">
                      <p className="flex items-center gap-1.5 text-xs font-medium text-ink-muted">
                        <span
                          aria-hidden
                          className={cn("h-1.5 w-1.5 rounded-full", available > 0 ? "bg-teal" : "bg-terracotta")}
                        />
                        {available > 0 ? `${available} available now` : "Waitlist open"}
                      </p>
                      <p className="mt-1 font-display text-2xl leading-tight tracking-[-0.02em] md:text-3xl">
                        {program.breed}
                      </p>
                      {program.profile ? (
                        <p className="mt-1 truncate text-sm text-ink-muted">
                          {program.profile.temperament.join(" · ")}
                        </p>
                      ) : null}
                    </div>
                    <span
                      aria-hidden
                      className="grid h-11 w-11 flex-none place-items-center rounded-full bg-ink text-cream-50 transition-transform duration-500 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:translate-x-0.5 group-hover:rotate-[-45deg] motion-reduce:transition-none"
                    >
                      <ArrowRight className="h-4 w-4" />
                    </span>
                  </div>
                </a>
              </li>
            ))}
          </ul>
        </nav>
      </header>

      {/* ───────────── One editorial row per breed ───────────── */}
      <div className={cn(WIDE, "divide-y divide-ink/10")}>
        {programs.map(({ program, photos, available }, i) => {
          const p = program.profile;
          const flip = i % 2 === 1;
          const [lead, ...rest] = photos;
          return (
            <section
              key={program.slug}
              id={program.slug}
              aria-labelledby={`${program.slug}-title`}
              className={cn(
                "grid scroll-mt-24 gap-8 py-12 md:gap-10 md:py-20 lg:items-center lg:gap-16 lg:py-24 xl:gap-24",
                // Photos take the narrower column: the copy is what people read.
                flip
                  ? "lg:grid-cols-[minmax(0,1.15fr)_minmax(0,0.85fr)]"
                  : "lg:grid-cols-[minmax(0,0.85fr)_minmax(0,1.15fr)]",
              )}
            >
              {/* Photos */}
              <div className={cn("grid gap-3", flip && "lg:order-2")}>
                <div className="relative aspect-[3/2] overflow-hidden rounded-2xl bg-cream-200">
                  {lead ? (
                    <Image
                      src={lead.url}
                      alt={lead.alt}
                      fill
                      sizes="(max-width: 1024px) 100vw, 42vw"
                      className="object-cover"
                    />
                  ) : null}
                  <span className="absolute left-4 top-4 inline-flex h-7 items-center gap-1.5 rounded-full bg-cream-50 px-3 text-xs font-semibold text-ink shadow-[0_1px_2px_rgba(17,17,15,0.12)]">
                    <span
                      aria-hidden
                      className={cn(
                        "h-1.5 w-1.5 rounded-full",
                        available > 0 ? "bg-teal" : "bg-terracotta",
                      )}
                    />
                    {available > 0 ? `${available} available` : "Waitlist open"}
                  </span>
                </div>
                {rest.length > 0 ? (
                  <div className="grid grid-cols-2 gap-3">
                    {rest.map((photo) => (
                      <div
                        key={photo.url}
                        className="relative aspect-[3/2] overflow-hidden rounded-xl bg-cream-200"
                      >
                        <Image
                          src={photo.url}
                          alt={photo.alt}
                          fill
                          sizes="(max-width: 1024px) 50vw, 21vw"
                          className="object-cover"
                        />
                      </div>
                    ))}
                  </div>
                ) : null}
              </div>

              {/* Copy */}
              <div className={cn(flip && "lg:order-1")}>
                <h2
                  id={`${program.slug}-title`}
                  className="text-balance font-display text-3xl leading-[1.05] tracking-[-0.02em] md:text-5xl"
                >
                  {program.breed}
                </h2>
                <p className="mt-3 max-w-[52ch] text-base leading-relaxed text-ink-soft md:text-lg">
                  {program.tagline}
                </p>

                {p ? (
                  <>
                    <ul aria-label="Temperament" className="mt-5 flex flex-wrap gap-2">
                      {p.temperament.map((t) => (
                        <li
                          key={t}
                          className="rounded-full bg-teal/[0.08] px-3 py-1 text-xs font-semibold text-teal-dark"
                        >
                          {t}
                        </li>
                      ))}
                    </ul>

                    <dl className="mt-8 grid grid-cols-2 gap-x-6 gap-y-5 border-y border-ink/10 py-6 sm:grid-cols-3">
                      <Fact label="Height" value={p.height} />
                      <Fact label="Weight" value={p.weight} />
                      <Fact label="Lifespan" value={p.lifespan} />
                      <Fact label="Coat" value={p.coat} className="col-span-2 sm:col-span-3" />
                      <Fact label="Origin" value={p.origin} className="col-span-2 sm:col-span-3" />
                    </dl>
                  </>
                ) : null}

                <div className="mt-7">
                  <h3 className="text-sm font-semibold">Every parent tested for</h3>
                  <ul className="mt-3 grid gap-2 text-sm text-ink-soft sm:grid-cols-2">
                    {program.parentHealthTests.map((test) => (
                      <li key={test} className="flex gap-2">
                        <Check aria-hidden className="mt-0.5 h-4 w-4 flex-shrink-0 text-teal" />
                        <span>{test}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                <p className="mt-6 text-sm text-ink-muted">
                  <span className="font-semibold text-ink">Before you buy, know about: </span>
                  {program.realityCheck
                    .slice(0, 4)
                    .map((r) => r.title.toLowerCase())
                    .join(", ")}
                  . The {program.breed} guide covers each in full.
                </p>

                <p className="mt-6 text-sm text-ink-muted">
                  Typically{" "}
                  <span className="font-semibold text-ink">
                    {program.priceRangeCents[0] === program.priceRangeCents[1]
                      ? formatPrice(program.priceRangeCents[0])
                      : `${formatPrice(program.priceRangeCents[0])}–${formatPrice(program.priceRangeCents[1])}`}
                  </span>
                  , health records and information pack included.
                </p>

                <div className="mt-8 flex flex-wrap gap-3">
                  <Link
                    href={
                      available > 0
                        ? `/adopt?q=${encodeURIComponent(program.breed)}`
                        : `/contact?subject=${encodeURIComponent(`Next ${program.breed} litter`)}`
                    }
                    className="inline-flex h-12 items-center gap-2 rounded-full bg-ink px-6 text-sm font-semibold text-cream-50 transition-colors hover:bg-ink/85 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ink focus-visible:ring-offset-2 focus-visible:ring-offset-cream-100"
                  >
                    {available > 0 ? `See ${available} ${program.breed} puppies` : `Ask about the next ${program.breed} litter`}
                    <ArrowRight aria-hidden className="h-4 w-4" />
                  </Link>
                  <Link
                    href={`/breeds/${program.slug}`}
                    className="inline-flex h-12 items-center gap-2 rounded-full border border-ink/15 px-6 text-sm font-semibold text-ink transition-colors hover:border-ink/40 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ink"
                  >
                    Read the {program.breed} guide
                  </Link>
                </div>
              </div>
            </section>
          );
        })}
      </div>

      {/* ───────────── Sources ───────────── */}
      <aside className="border-t border-ink/10">
        <div className="mx-auto max-w-3xl px-5 py-10 text-center text-xs leading-relaxed text-ink-muted">
          Breed facts are typical ranges for each breed, not a promise about an
          individual puppy. Sources:{" "}
          {BREED_SOURCES.map((s, i) => (
            <span key={s.url}>
              <a
                href={s.url}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-0.5 underline underline-offset-2 hover:text-ink"
              >
                {s.label}
                <ArrowUpRight aria-hidden className="h-3 w-3" />
              </a>
              {i < BREED_SOURCES.length - 1 ? " · " : "."}
            </span>
          ))}
        </div>
      </aside>
    </main>
  );
}

function Fact({
  label,
  value,
  className,
}: {
  label: string;
  value: string;
  className?: string;
}) {
  return (
    <div className={className}>
      <dt className="text-xs font-medium text-ink-muted">{label}</dt>
      <dd className="mt-1 text-sm font-semibold leading-snug text-ink">{value}</dd>
    </div>
  );
}
