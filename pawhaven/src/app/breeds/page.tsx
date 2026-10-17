import Link from "next/link";
import type { Metadata } from "next";
import { ArrowRight } from "lucide-react";
import { db } from "@/lib/db";
import { KENNEL } from "@/lib/kennel";
import { BREED_PROGRAMS } from "@/lib/breed-programs";
import { VerificationBar } from "@/components/marketing/verification-bar";
import { JsonLd } from "@/components/seo/json-ld";
import { SITE, breadcrumbJsonLd } from "@/lib/seo";

export const dynamic = "force-dynamic";

// A function, not a constant: the location is admin-editable.
export function generateMetadata(): Metadata {
  return {
    title: { absolute: "French Bulldog, Cavapoo & Poodle Breeder — Our Breed Programs" },
    description:
      `French Bulldogs, Cavapoos and Toy & Miniature Poodles, raised at home in ` +
      `${KENNEL.postal.addressLocality}, ${KENNEL.postal.addressRegion}. Every parent health tested; delivered to all 50 states.`,
    alternates: { canonical: "/breeds" },
  };
}

export default async function BreedsIndexPage() {
  // One grouped count instead of a query per breed.
  const counts = await db.pet.groupBy({
    by: ["breedPrimary"],
    where: { status: "AVAILABLE" },
    _count: { _all: true },
  });
  const availableFor = (breed: string) =>
    counts.find((c) => c.breedPrimary === breed)?._count._all ?? 0;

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

      <header className="border-b border-ink/10">
        <div className="container py-12 md:py-20">
          <span className="text-xs font-bold uppercase tracking-[0.2em] text-ink-muted">
            Our programs
          </span>
          <h1 className="mt-4 max-w-4xl font-display text-[clamp(2.25rem,6vw,4.5rem)] leading-[0.98] tracking-tight">
            French Bulldogs, Cavapoos &amp; Poodles. Nothing hidden.
          </h1>
          <p className="mt-6 max-w-3xl text-lg leading-relaxed text-ink-soft md:text-xl">
            We run three small breeding programs from our home in{" "}
            {KENNEL.postal.addressLocality}, {KENNEL.postal.addressRegion}, under USDA licence #
            {KENNEL.usdaLicence}. We keep the list short deliberately — every
            parent is health tested before a mating, and that is not something
            you can do properly across a dozen breeds.
          </p>
        </div>
      </header>

      <section className="container py-12 md:py-20">
        <ul className="grid gap-5 md:grid-cols-2">
          {BREED_PROGRAMS.map((program) => {
            const available = availableFor(program.breed);
            return (
              <li key={program.slug}>
                <Link
                  href={`/breeds/${program.slug}`}
                  className="group flex h-full flex-col rounded-[2rem] border border-ink/10 bg-cream-50 p-7 transition hover:-translate-y-1 hover:border-ink/30 md:p-9"
                >
                  <div className="flex items-start justify-between gap-4">
                    <h2 className="font-display text-3xl tracking-tight md:text-4xl">
                      {program.breed}
                    </h2>
                    <span className="flex-shrink-0 rounded-full bg-cream-200 px-3 py-1.5 text-xs font-semibold">
                      {available > 0 ? `${available} available` : "Waitlist"}
                    </span>
                  </div>

                  <p className="mt-3 text-ink-muted">{program.tagline}</p>

                  <dl className="mt-6 flex-1 space-y-2 text-sm">
                    <div className="flex gap-2">
                      <dt className="w-28 flex-shrink-0 text-ink-muted">
                        Parents tested
                      </dt>
                      <dd>{program.parentHealthTests.join(", ")}</dd>
                    </div>
                    <div className="flex gap-2">
                      <dt className="w-28 flex-shrink-0 text-ink-muted">
                        Honest about
                      </dt>
                      <dd>
                        {program.realityCheck
                          .slice(0, 3)
                          .map((r) => r.title.toLowerCase())
                          .join(", ")}
                        , and more
                      </dd>
                    </div>
                  </dl>

                  <span className="mt-7 inline-flex items-center gap-1.5 text-sm font-semibold underline-offset-4 group-hover:underline">
                    Read the {program.breed} guide
                    <ArrowRight className="h-4 w-4" />
                  </span>
                </Link>
              </li>
            );
          })}
        </ul>
      </section>
    </main>
  );
}
