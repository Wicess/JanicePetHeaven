import Link from "next/link";
import type { Metadata } from "next";
import { ArrowRight } from "lucide-react";
import { db } from "@/lib/db";
import { KENNEL } from "@/lib/kennel";
import { BREED_PROGRAMS } from "@/lib/breed-programs";
import { VerificationBar } from "@/components/marketing/verification-bar";

export const dynamic = "force-dynamic";

const region = KENNEL.postal.addressRegion;

export const metadata: Metadata = {
  title: `Our four breed programs · ${region} dog breeder`,
  description:
    `We breed French Bulldogs, Golden Retrievers, Labrador Retrievers and German Shepherds in ` +
    `${KENNEL.postal.addressLocality}, ${region}. Every parent health tested, every puppy documented, ` +
    `and each breed's genuine downsides published before you pay anything.`,
  alternates: { canonical: "/breeds" },
};

export default async function BreedsIndexPage() {
  // One grouped count instead of four queries.
  const counts = await db.pet.groupBy({
    by: ["breedPrimary"],
    where: { status: "AVAILABLE" },
    _count: { _all: true },
  });
  const availableFor = (breed: string) =>
    counts.find((c) => c.breedPrimary === breed)?._count._all ?? 0;

  return (
    <main className="grain flex-1">
      <VerificationBar />

      <header className="border-b border-ink/10">
        <div className="container py-12 md:py-20">
          <span className="text-xs font-bold uppercase tracking-[0.2em] text-ink-muted">
            Our programs
          </span>
          <h1 className="mt-4 max-w-4xl font-display text-[clamp(2.25rem,6vw,4.5rem)] leading-[0.98] tracking-tight">
            Four breeds. One kennel. Nothing hidden.
          </h1>
          <p className="mt-6 max-w-3xl text-lg leading-relaxed text-ink-soft md:text-xl">
            We run four small programs from our home in{" "}
            {KENNEL.postal.addressLocality}, {region}, under USDA licence #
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
