import Link from "next/link";
import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { ShieldCheck } from "lucide-react";
import { db } from "@/lib/db";
import { getSession } from "@/lib/auth";
import { KENNEL } from "@/lib/kennel";
import { BREED_PROGRAMS, programBySlug } from "@/lib/breed-programs";
import { faqsForBreed, faqJsonLd } from "@/lib/breed-faqs";
import { breadcrumbJsonLd } from "@/lib/seo";
import { PetCard } from "@/components/marketing/pet-card";
import { VerificationBar } from "@/components/marketing/verification-bar";
import { Button } from "@/components/ui/button";

export const dynamic = "force-dynamic";

interface PageProps {
  params: Promise<{ slug: string }>;
}

/** Four hubs, four static params — cheap enough to enumerate. */
export function generateStaticParams() {
  return BREED_PROGRAMS.map((p) => ({ slug: p.slug }));
}

export async function generateMetadata({
  params,
}: PageProps): Promise<Metadata> {
  const { slug } = await params;
  const program = programBySlug(slug);
  if (!program) return { title: "Breed not found" };

  const region = KENNEL.postal.addressRegion;
  const title = `${program.breed} puppies for sale in ${region} · health-tested parents`;
  const description =
    `${program.breed} puppies from a USDA-licensed ${region} breeder. Both parents tested for ` +
    `${program.parentHealthTests.slice(0, 3).join(", ")}. Full vet records, written guarantees, and the honest ` +
    `downsides of the breed published before you pay anything.`;

  return {
    title,
    description,
    alternates: { canonical: `/breeds/${slug}` },
    openGraph: { title, description, url: `/breeds/${slug}`, type: "website" },
  };
}

export default async function BreedHubPage({ params }: PageProps) {
  const { slug } = await params;
  const program = programBySlug(slug);
  if (!program) notFound();

  const [user, pets] = await Promise.all([
    getSession(),
    db.pet.findMany({
      where: { breedPrimary: program.breed, status: { in: ["AVAILABLE", "PENDING"] } },
      include: { media: { orderBy: { sortOrder: "asc" } } },
      orderBy: [{ status: "asc" }, { createdAt: "desc" }],
      take: 8,
    }),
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
      ageMonths: pet.ageMonths,
      size: pet.size,
      isHouseTrained: pet.isHouseTrained,
      shelterCity: pet.shelterCity,
      shelterState: pet.shelterState,
      status: pet.status,
      primaryPhoto: primary ? { url: primary.url, altText: primary.altText } : null,
      videoUrl: pet.media.find((m) => m.type === "VIDEO")?.url ?? null,
      photoCount: photos.length,
      isSaved: savedIds.has(pet.id),
    };
  });

  const faqs = faqsForBreed(program);
  const siteUrl = process.env.NEXT_PUBLIC_SITE_URL ?? KENNEL.siteUrl;
  const region = KENNEL.postal.addressRegion;

  return (
    <main className="grain flex-1">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(faqJsonLd(faqs)) }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(
            breadcrumbJsonLd([
              { name: "Home", url: siteUrl },
              { name: program.breed, url: `${siteUrl}/breeds/${program.slug}` },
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
            {program.breed} puppies for sale in {region}
          </h1>

          <p className="mt-6 max-w-3xl text-lg leading-relaxed text-ink-soft md:text-xl">
            We are a USDA-licensed breeder (licence #{KENNEL.usdaLicence}) in{" "}
            {KENNEL.postal.addressLocality}, {region}, running a small{" "}
            {program.breed} program from our home. Every parent is tested for{" "}
            {program.parentHealthTests.join(", ")} before a mating, every puppy
            leaves with a full vet record and a written health guarantee, and we
            publish the breed&rsquo;s genuine downsides on this page rather than
            after you have paid a deposit.
          </p>

          <div className="mt-8 flex flex-wrap gap-3">
            <Link href={`/adopt?q=${encodeURIComponent(program.breed)}`}>
              <Button size="lg">
                See available {program.breed}s ({cards.length})
              </Button>
            </Link>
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
          <div className="mt-8 overflow-x-auto">
            <table className="w-full min-w-[36rem] border-collapse text-left">
              <tbody className="text-sm md:text-base">
                {[
                  ["Size", program.size.charAt(0) + program.size.slice(1).toLowerCase()],
                  ["Energy level", program.energyLevel.replace("_", " ").toLowerCase()],
                  ["Good with children", compat(program.goodWithKids)],
                  ["Good with dogs", compat(program.goodWithDogs)],
                  ["Good with cats", compat(program.goodWithCats)],
                  ["Parent health testing", program.parentHealthTests.join(", ")],
                  ["Breeder licence", `USDA #${KENNEL.usdaLicence} · ${KENNEL.statePermit}`],
                  ["Location", `${KENNEL.postal.addressLocality}, ${region}`],
                  ["Delivery area", KENNEL.serviceArea.join(", ")],
                ].map(([label, value]) => (
                  <tr key={label} className="border-b border-cream-300">
                    <th
                      scope="row"
                      className="w-52 py-3.5 pr-6 align-top font-medium text-ink-muted"
                    >
                      {label}
                    </th>
                    <td className="py-3.5 align-top">{value}</td>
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
      ) : null}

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
          <dl className="mt-10 max-w-4xl divide-y divide-cream-300 border-y border-cream-300">
            {faqs.map((faq) => (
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
        </div>
      </section>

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
