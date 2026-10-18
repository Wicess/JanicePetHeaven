import Link from "next/link";
import Image from "next/image";
import type { Metadata } from "next";
import { ArrowRight, ArrowUpRight, Check } from "lucide-react";
import { db } from "@/lib/db";
import { KENNEL } from "@/lib/kennel";
import { BREED_PROGRAMS, BREED_SOURCES } from "@/lib/breed-programs";
import { VerificationBar } from "@/components/marketing/verification-bar";
import { JsonLd } from "@/components/seo/json-ld";
import { SITE, breadcrumbJsonLd } from "@/lib/seo";
import { cn } from "@/lib/utils";

export const dynamic = "force-dynamic";

// A function, not a constant: the location is admin-editable.
export function generateMetadata(): Metadata {
  return {
    title: { absolute: "French Bulldog, Cavapoo & Poodle Breeder | Our Breeds" },
    description:
      `French Bulldogs, Cavapoos and Toy & Miniature Poodles, raised at home in ` +
      `${KENNEL.postal.addressLocality}, ${KENNEL.postal.addressRegion}. Every parent health tested; delivered to all 50 states.`,
    alternates: { canonical: "/breeds" },
  };
}

type Photo = { url: string; alt: string };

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
    select: { url: true, altText: true, pet: { select: { name: true } } },
  });
  return rows.map((r) => ({
    url: r.url,
    alt: r.altText ?? `${r.pet.name}, one of our ${breed} puppies`,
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

  // The three breed hubs as one list, so engines see the programs as a set.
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

      {/* ───────────── Header: centred title over the three breeds ───────────── */}
      <header className="relative isolate overflow-hidden border-b border-ink/10">
        <div
          aria-hidden
          className="pointer-events-none absolute left-1/2 top-0 -z-10 h-[520px] w-[900px] -translate-x-1/2 rounded-full bg-teal/[0.06] blur-3xl"
        />
        <div className="container flex flex-col items-center pb-14 pt-14 text-center md:pb-20 md:pt-20">
          <p className="inline-flex items-center gap-2 rounded-full border border-ink/10 bg-cream-50 px-3.5 py-1.5 text-xs font-medium text-ink-soft">
            <span aria-hidden className="h-1.5 w-1.5 rounded-full bg-teal" />
            Three breeds · USDA licence #{KENNEL.usdaLicence}
          </p>

          <h1 className="mt-6 max-w-4xl text-balance font-display text-[clamp(2.4rem,6.2vw,5rem)] leading-[1.02] tracking-[-0.025em]">
            French Bulldogs, Cavapoos &amp; Poodles.{" "}
            <em className="font-serif font-normal italic text-terracotta">
              Nothing hidden.
            </em>
          </h1>

          <p className="mt-6 max-w-[62ch] text-pretty text-lg leading-relaxed text-ink-soft md:text-xl">
            Three small breeding programs, raised in our home in{" "}
            {KENNEL.postal.addressLocality}, {KENNEL.postal.addressRegion}. We keep
            the list short on purpose: testing every parent properly before a
            mating isn&apos;t something you can do across a dozen breeds.
          </p>

          {/* One real puppy per breed, each a jump link to its section. */}
          <nav aria-label="Jump to a breed" className="mt-12 w-full max-w-3xl">
            <ul className="grid grid-cols-3 gap-3 sm:gap-5">
              {programs.map(({ program, photos, available }, i) => (
                <li key={program.slug}>
                  <a
                    href={`#${program.slug}`}
                    className={cn(
                      "group block focus-visible:outline-none",
                      // A gentle stagger so the trio reads as a set, not a grid.
                      i === 1 ? "sm:-translate-y-4" : "sm:translate-y-2",
                    )}
                  >
                    <div className="relative aspect-[3/4] overflow-hidden rounded-t-[999px] rounded-b-2xl bg-cream-200 ring-1 ring-ink/[0.06] transition-shadow duration-300 group-hover:shadow-[0_8px_18px_-8px_rgba(17,17,15,0.25)] group-focus-visible:ring-2 group-focus-visible:ring-ink">
                      {photos[0] ? (
                        <Image
                          src={photos[0].url}
                          alt={photos[0].alt}
                          fill
                          priority
                          sizes="(max-width: 640px) 30vw, 240px"
                          className="object-cover transition-transform duration-700 ease-out group-hover:scale-[1.04] motion-reduce:transition-none"
                        />
                      ) : null}
                    </div>
                    <p className="mt-3 font-display text-base tracking-tight sm:text-lg">
                      {program.breed}
                    </p>
                    <p className="text-xs text-ink-muted">
                      {available > 0 ? `${available} available now` : "Join the waitlist"}
                    </p>
                  </a>
                </li>
              ))}
            </ul>
          </nav>
        </div>
      </header>

      {/* ───────────── One editorial row per breed ───────────── */}
      <div className="container divide-y divide-ink/10">
        {programs.map(({ program, photos, available }, i) => {
          const p = program.profile;
          const flip = i % 2 === 1;
          const [lead, ...rest] = photos;
          return (
            <section
              key={program.slug}
              id={program.slug}
              aria-labelledby={`${program.slug}-title`}
              className="grid scroll-mt-24 gap-10 py-16 md:py-24 lg:grid-cols-2 lg:items-center lg:gap-16"
            >
              {/* Photos */}
              <div className={cn("grid gap-3", flip && "lg:order-2")}>
                <div className="relative aspect-[4/3] overflow-hidden rounded-2xl bg-cream-200">
                  {lead ? (
                    <Image
                      src={lead.url}
                      alt={lead.alt}
                      fill
                      sizes="(max-width: 1024px) 100vw, 50vw"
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
                        className="relative aspect-[4/3] overflow-hidden rounded-xl bg-cream-200"
                      >
                        <Image
                          src={photo.url}
                          alt={photo.alt}
                          fill
                          sizes="(max-width: 1024px) 50vw, 25vw"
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
                  className="text-balance font-display text-4xl leading-[1.05] tracking-[-0.02em] md:text-5xl"
                >
                  {program.breed}
                </h2>
                <p className="mt-3 max-w-[52ch] text-lg leading-relaxed text-ink-soft">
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
                    {formatPrice(program.priceRangeCents[0])}–
                    {formatPrice(program.priceRangeCents[1])}
                  </span>
                  , health records and information pack included.
                </p>

                <div className="mt-8 flex flex-wrap gap-3">
                  <Link
                    href={`/adopt?q=${encodeURIComponent(program.breed)}`}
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
        <div className="container max-w-3xl py-10 text-center text-xs leading-relaxed text-ink-muted">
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
