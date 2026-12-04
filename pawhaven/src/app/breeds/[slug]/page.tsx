import Link from "next/link";
import { notFound, permanentRedirect } from "next/navigation";
import type { Metadata } from "next";
import { ShieldCheck } from "lucide-react";
import { db } from "@/lib/db";
import { getSession } from "@/lib/auth";
import { KENNEL, homeBase, isKennelPlaceholder, licenceLine } from "@/lib/kennel";
import {
  BREED_PROGRAMS,
  RETIRED_BREED_PROGRAMS,
  programBySlug,
} from "@/lib/breed-programs";
import { refreshBreedPrograms } from "@/lib/breed-programs-store";
import { faqsForBreed, faqJsonLd } from "@/lib/breed-faqs";
import { SITE, breadcrumbJsonLd } from "@/lib/seo";
import { getBreedLooks, getBreedStats } from "@/lib/breed-stats";
import { breedDescription, breedTitle } from "@/lib/seo-copy";
import { DELIVERY_STATES } from "@/lib/locations";
import { guidesForBreed } from "@/lib/guides";
import { PetCard } from "@/components/marketing/pet-card";
import { BreedColourIndex } from "@/components/marketing/breed-colour-index";
import { VerificationBar } from "@/components/marketing/verification-bar";
import { Button } from "@/components/ui/button";
import { petPhotoAlt } from "@/lib/photo-alt";

export const dynamic = "force-dynamic";

interface PageProps {
  params: Promise<{ slug: string }>;
}

export async function generateMetadata({
  params,
}: PageProps): Promise<Metadata> {
  const { slug } = await params;
  await refreshBreedPrograms();
  const program = programBySlug(slug);
  if (!program) return {};

  // Wording from the 2026-11-04 keyword map (src/lib/seo-copy.ts).
  const range = (await getBreedStats()).get(program.breed);
  const looks = await getBreedLooks(program.breed);
  const title = breedTitle(slug, program.breed, looks);
  const description = breedDescription(slug, program.breed, looks, range);

  return {
    title: { absolute: title },
    description,
    alternates: { canonical: `/breeds/${slug}` },
    openGraph: { title, description, url: `/breeds/${slug}`, type: "website" },
  };
}

export default async function BreedHubPage({ params }: PageProps) {
  const { slug } = await params;
  // Breeds live in the database (/admin/breeds), so any slug may be new.
  await refreshBreedPrograms();
  const program = programBySlug(slug);
  if (!program) {
    // A program we used to run, now removed: its hub may be indexed or
    // linked, so pass that on to the breeds index rather than 404. Done here,
    // not in next.config, so re-adding the breed in the admin just works.
    if (RETIRED_BREED_PROGRAMS.some((p) => p.slug === slug)) permanentRedirect("/breeds");
    notFound();
  }

  const [user, pets, stats, looks] = await Promise.all([
    getSession(),
    db.pet.findMany({
      where: { breedPrimary: program.breed, status: { in: ["AVAILABLE", "PENDING"] } },
      include: { media: { orderBy: { sortOrder: "asc" } } },
      orderBy: [{ status: "asc" }, { createdAt: "desc" }],
      take: 8,
    }),
    getBreedStats(),
    getBreedLooks(program.breed),
  ]);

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
      primaryPhoto: primary ? { url: primary.url, altText: petPhotoAlt(pet) } : null,
      videoUrl: pet.media.find((m) => m.type === "VIDEO")?.url ?? null,
      photoCount: photos.length,
      isSaved: savedIds.has(pet.id),
    };
  });

  const faqs = faqsForBreed(program, stats.get(program.breed));
  // Breed-specific guides first, general buying guides after.
  const siteUrl = SITE.url;
  const price = stats.get(program.breed);
  const usd = (cents: number) => `$${Math.round(cents / 100).toLocaleString("en-US")}`;
  const showPrice = KENNEL.publishPrices && price && price.count > 0;
  /* One Product for the breed with an AggregateOffer across the puppies
     listed now: low/high price and count are exactly what shopping results
     and AI answers to "how much is a <breed> puppy" read. Only when prices
     are public. */
  const productLd = showPrice
    ? {
        "@context": "https://schema.org",
        "@type": "Product",
        "@id": `${siteUrl}/breeds/${program.slug}#product`,
        name: `${program.breed} puppy`,
        description: program.tagline,
        url: `${siteUrl}/breeds/${program.slug}`,
        brand: { "@type": "Brand", name: KENNEL.name },
        image: cards[0]?.primaryPhoto?.url,
        offers: {
          "@type": "AggregateOffer",
          priceCurrency: "USD",
          lowPrice: (price.minCents / 100).toFixed(2),
          highPrice: (price.maxCents / 100).toFixed(2),
          offerCount: price.count,
          availability: "https://schema.org/InStock",
          seller: { "@id": `${siteUrl}/#organization` },
        },
      }
    : null;
  const guides = guidesForBreed(program.slug).sort(
    (a, b) => a.breeds.length - b.breeds.length,
  );
  const base = homeBase();

  return (
    <main className="grain flex-1">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(faqJsonLd(faqs)) }}
      />
      {productLd ? (
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(productLd) }}
        />
      ) : null}
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(
            breadcrumbJsonLd([
              { name: "Home", url: siteUrl },
              { name: "Breeds", url: `${siteUrl}/breeds` },
              { name: `${program.breed} puppies for sale`, url: `${siteUrl}/breeds/${program.slug}` },
            ]),
          ),
        }}
      />

      <VerificationBar />

      {/*
        The answer to the page's title question sits in the first ~200 words.
        AI retrieval weights the opening of a passage heavily, so burying the
        substance under a hero image costs citations.
      */}
      <header className="border-b border-ink/10">
        <div className="container py-12 md:py-20">
          <nav aria-label="Breadcrumb" className="text-sm text-ink-muted">
            <Link href="/" className="hover:text-ink">
              Home
            </Link>
            <span className="mx-2" aria-hidden>
              /
            </span>
            <span>{program.breed}</span>
          </nav>

          <h1 className="mt-5 max-w-4xl font-display text-[clamp(2.25rem,6vw,4.5rem)] leading-[0.98] tracking-tight">
            {program.breed} puppies for sale
          </h1>

          <p className="mt-4 max-w-3xl text-base leading-relaxed text-ink-soft md:mt-6 md:text-lg lg:text-xl">
            {isKennelPlaceholder("usdaLicence")
              ? "We are a small breeder"
              : `We are a USDA-licensed breeder (licence #${KENNEL.usdaLicence})`}
            {base ? ` in ${base}` : ""}, running a small{" "}
            {program.breed} program from our home. Every parent is tested for{" "}
            {program.parentHealthTests.join(", ")} before a mating, every puppy
            leaves with a full vet record and a written health guarantee, and we
            publish the breed&rsquo;s genuine downsides on this page rather than
            after you have paid a deposit. We deliver {program.breed} puppies
            to all 50 states — driven to your door or flown in the cabin with a
            flight nanny, never as cargo.
          </p>

          <div className="mt-8 flex flex-wrap gap-3">
            {cards.length > 0 ? (
              <Link href={`/adopt?q=${encodeURIComponent(program.breed)}`}>
                <Button size="lg">
                  See available {program.breed}s ({cards.length})
                </Button>
              </Link>
            ) : (
              <Link href={`/contact?subject=${encodeURIComponent(`Next ${program.breed} litter`)}`}>
                <Button size="lg">Ask about the next {program.breed} litter</Button>
              </Link>
            )}
            <a href="#faq">
              <Button variant="outline" size="lg">
                Common questions
              </Button>
            </a>
          </div>
        </div>
      </header>

      {/* Facts as a table — an extractable format for both crawlers and people. */}
      <section className="border-b border-ink/10 bg-cream-50">
        <div className="container py-14 md:py-20">
          <h2 className="font-display text-3xl tracking-tight md:text-4xl">
            {program.breed} at a glance
          </h2>
          {/* Stacks label over value on phones (a forced min-width used to
              cut the values off mid-word); a real table from sm up. */}
          <div className="mt-8">
            <table className="w-full border-collapse text-left">
              <tbody className="text-sm md:text-base">
                {[
                  ["Size", program.size.charAt(0) + program.size.slice(1).toLowerCase()],
                  ["Energy level", program.energyLevel.replace("_", " ").toLowerCase()],
                  ["Good with children", compat(program.goodWithKids)],
                  ["Good with dogs", compat(program.goodWithDogs)],
                  ["Good with cats", compat(program.goodWithCats)],
                  ["Parent health testing", program.parentHealthTests.join(", ")],
                  ...(licenceLine() ? [["Breeder licence", licenceLine()!]] : []),
                  ...(base ? [["Location", base]] : []),
                  ["Delivery", "All 50 states — ground delivery or in-cabin flight nanny, never cargo"],
                  ["Available now", String(stats.get(program.breed)?.count ?? 0)],
                  ...(showPrice
                    ? [["Price", `${usd(price.minCents)}–${usd(price.maxCents)} across the puppies listed now; each puppy's price is on its page`]]
                    : []),
                ].map(([label, value]) => (
                  <tr key={label} className="block border-b border-cream-300 py-3 sm:table-row sm:py-0">
                    <th
                      scope="row"
                      className="block text-xs font-medium uppercase tracking-wide text-ink-muted sm:table-cell sm:w-52 sm:py-3.5 sm:pr-6 sm:align-top sm:text-sm sm:normal-case sm:tracking-normal md:text-base"
                    >
                      {label}
                    </th>
                    <td className="mt-1 block sm:mt-0 sm:table-cell sm:py-3.5 sm:align-top">{value}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </section>

      {cards.length > 0 ? (
        <section className="border-b border-ink/10">
          <div className="container py-14 md:py-20">
            <div className="flex flex-wrap items-end justify-between gap-4">
              <h2 className="font-display text-3xl tracking-tight md:text-4xl">
                Available now
              </h2>
              <Link
                href={`/adopt?q=${encodeURIComponent(program.breed)}`}
                className="text-sm font-medium text-terracotta-dark underline-offset-4 hover:underline"
              >
                See all →
              </Link>
            </div>
            <ul className="mt-10 grid grid-cols-2 gap-4 md:gap-6 lg:grid-cols-4">
              {cards.map((pet) => (
                <li key={pet.slug}>
                  <PetCard pet={pet} />
                </li>
              ))}
            </ul>
          </div>
        </section>
      ) : (
        <section className="border-b border-ink/10">
          <div className="container py-14 md:py-20">
            <h2 className="font-display text-3xl tracking-tight md:text-4xl">
              No {program.breed} puppies listed right now
            </h2>
            <p className="mt-3 max-w-2xl text-ink-soft">
              New litters appear here the day they are ready to meet families.
              Tell us what you are hoping for (size, coat, sex, timing) and we
              will let you know when a {program.breed} puppy that fits is
              listed.
            </p>
            <Link
              href={`/contact?subject=${encodeURIComponent(`Next ${program.breed} litter`)}`}
              className="mt-6 inline-block text-sm font-medium text-terracotta-dark underline-offset-4 hover:underline"
            >
              Ask about the next litter →
            </Link>
          </div>
        </section>
      )}

      <BreedColourIndex slug={slug} breed={program.breed} looks={looks} />

      <section className="border-b border-ink/10 bg-sage">
        <div className="container py-14 md:py-20">
          <h2 className="font-display text-3xl tracking-tight md:text-4xl">
            What a {program.breed} will need from you
          </h2>
          <p className="mt-3 max-w-2xl text-ink-soft">
            The parts other listings leave out. If any of this is a dealbreaker,
            that is a good outcome for both of us.
          </p>
          <ul className="mt-10 grid gap-4 md:grid-cols-2 lg:grid-cols-3">
            {program.realityCheck.map((item) => (
              <li key={item.title} className="rounded-3xl bg-cream-50 p-6 md:p-7">
                <h3 className="font-display text-xl tracking-tight md:text-2xl">
                  {item.title}
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-ink-soft">
                  {item.body}
                </p>
              </li>
            ))}
          </ul>
        </div>
      </section>

      {/* Direct Q&A phrasing — the format generative engines quote most. */}
      <section id="faq" className="scroll-mt-8">
        <div className="container py-14 md:py-20">
          <h2 className="font-display text-3xl tracking-tight md:text-4xl">
            {program.breed} questions, answered
          </h2>
          {/* The essentials (no topic) stay open; the long tail is grouped by
              topic and collapsible. Collapsed answers are still in the HTML,
              so crawlers and answer engines read every one. */}
          <dl className="mt-10 max-w-4xl divide-y divide-cream-300 border-y border-cream-300">
            {faqs
              .filter((faq) => !faq.topic)
              .map((faq) => (
                <div key={faq.question} className="py-7">
                  <dt className="font-display text-xl tracking-tight md:text-2xl">
                    {faq.question}
                  </dt>
                  <dd className="mt-3 leading-relaxed text-ink-soft">
                    {faq.answer}
                  </dd>
                </div>
              ))}
          </dl>
          {[...new Set(faqs.flatMap((f) => (f.topic ? [f.topic] : [])))].map(
            (topic) => (
              <div key={topic} className="mt-14 max-w-4xl">
                <h3 className="font-display text-2xl tracking-tight md:text-3xl">
                  {topic}
                </h3>
                <div className="mt-6 divide-y divide-cream-300 border-y border-cream-300">
                  {faqs
                    .filter((faq) => faq.topic === topic)
                    .map((faq) => (
                      <details key={faq.question} className="group py-5">
                        <summary className="flex cursor-pointer list-none items-start justify-between gap-6 font-display text-lg tracking-tight md:text-xl [&::-webkit-details-marker]:hidden">
                          <span>{faq.question}</span>
                          <span
                            aria-hidden="true"
                            className="mt-1 shrink-0 text-ink-soft transition-transform duration-200 group-open:rotate-45 motion-reduce:transition-none"
                          >
                            +
                          </span>
                        </summary>
                        <p className="mt-3 leading-relaxed text-ink-soft">
                          {faq.answer}
                        </p>
                      </details>
                    ))}
                </div>
              </div>
            ),
          )}
        </div>
      </section>

      {/* Breed → state links: the internal path that lets each state page
          rank for "<breed> puppies for sale in <state>". */}
      <section className="border-t border-ink/10">
        <div className="container py-14 md:py-20">
          <h2 className="font-display text-3xl tracking-tight md:text-4xl">
            {program.breed} puppies delivered to your state
          </h2>
          {/* Phones show just the state (two-line "<breed> puppies in X"
              links made this list several screens long); the breed prefix
              stays in the link text for screen readers and crawlers. */}
          <ul className="mt-6 grid grid-cols-2 gap-x-4 text-sm sm:mt-8 sm:grid-cols-3 sm:gap-x-6 sm:gap-y-2 lg:grid-cols-5">
            {DELIVERY_STATES.map((st) => (
              <li key={st.slug}>
                <Link
                  href={`/puppies-for-sale/${st.slug}`}
                  className="inline-flex min-h-10 items-center text-ink-soft underline-offset-4 transition hover:text-ink hover:underline sm:inline-block sm:min-h-0 sm:py-1"
                >
                  <span className="sr-only sm:not-sr-only">
                    {program.breed} puppies in{" "}
                  </span>
                  {st.name}
                </Link>
              </li>
            ))}
          </ul>
        </div>
      </section>

      {guides.length > 0 ? (
        <section className="border-t border-ink/10 bg-cream-50">
          <div className="container py-14 md:py-20">
            <h2 className="font-display text-3xl tracking-tight md:text-4xl">
              {program.breed} buying guides
            </h2>
            <ul className="mt-8 grid gap-4 md:grid-cols-2 lg:grid-cols-3">
              {guides.map((g) => (
                <li key={g.slug}>
                  <Link
                    href={`/guides/${g.slug}`}
                    className="flex h-full flex-col rounded-3xl border border-ink/10 bg-cream-100 p-6 transition hover:border-ink/30"
                  >
                    <span className="font-mono text-[10px] uppercase tracking-[0.2em] text-ink-muted">
                      {g.category}
                    </span>
                    <span className="mt-2 font-display text-xl tracking-tight">
                      {g.question}
                    </span>
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        </section>
      ) : null}

      <section className="border-t border-ink/10 bg-cream-50">
        <div className="container py-14 md:py-20">
          <h2 className="font-display text-3xl tracking-tight md:text-4xl">
            Our other breed programs
          </h2>
          <ul className="mt-8 flex flex-wrap gap-3">
            {BREED_PROGRAMS.filter((p) => p.slug !== program.slug).map((p) => (
              <li key={p.slug}>
                <Link
                  href={`/breeds/${p.slug}`}
                  className="inline-flex items-center gap-2 rounded-full border border-ink/15 px-5 py-3 text-sm font-medium transition hover:border-ink"
                >
                  <ShieldCheck className="h-4 w-4 text-sage-dark" />
                  {p.breed}
                </Link>
              </li>
            ))}
          </ul>
        </div>
      </section>
    </main>
  );
}

function compat(value: string) {
  if (value === "YES") return "Yes";
  if (value === "NO") return "No";
  if (value === "WITH_TRAINING") return "Yes, with training";
  return "Depends on the individual";
}
