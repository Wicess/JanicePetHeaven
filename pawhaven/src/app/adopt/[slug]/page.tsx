import Link from "next/link";
import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { ChevronLeft } from "lucide-react";
import { Button } from "@/components/ui/button";
import { db } from "@/lib/db";
import { getSession } from "@/lib/auth";
import { petToJsonLd } from "@/lib/jsonld";
import { programForBreed } from "@/lib/breed-programs";
import { PetGallery } from "@/components/marketing/pet-gallery";
import { PetCard } from "@/components/marketing/pet-card";
import { CompatibilityGrid } from "@/components/marketing/compatibility-grid";
import { DetailDisclosure } from "@/components/marketing/detail-disclosure";
import { VerificationBar } from "@/components/marketing/verification-bar";
import { PuppyReserveRail } from "@/components/marketing/puppy-reserve-rail";
// Type only — the timeline is now rendered inline inside a disclosure rather
// than as a full-bleed band, but the event shape stays shared.
import type { HealthEvent } from "@/components/marketing/puppy-health-record";

export const dynamic = "force-dynamic";

interface PageProps {
  params: Promise<{ slug: string }>;
}

export async function generateMetadata({
  params,
}: PageProps): Promise<Metadata> {
  const { slug } = await params;
  const pet = await db.pet.findUnique({
    where: { slug },
    select: { name: true, bio: true, breedPrimary: true },
  });
  if (!pet) return { title: "Puppy not found" };
  const description =
    pet.bio?.slice(0, 160) ??
    `Meet ${pet.name}, a ${pet.breedPrimary ?? "puppy"} from our licensed breeding program.`;
  return {
    title: `${pet.name} · ${pet.breedPrimary ?? "puppy"}`,
    description,
    alternates: { canonical: `/adopt/${slug}` },
    openGraph: {
      title: `Meet ${pet.name}`,
      description,
      url: `/adopt/${slug}`,
      type: "website",
    },
  };
}

export default async function PetProfilePage({ params }: PageProps) {
  const { slug } = await params;

  const [user, pet] = await Promise.all([
    getSession(),
    db.pet.findUnique({
      where: { slug },
      include: {
        media: { orderBy: [{ isPrimary: "desc" }, { sortOrder: "asc" }] },
        vaccinations: { orderBy: { administeredAt: "asc" } },
        medical: { orderBy: { recordedAt: "asc" } },
      },
    }),
  ]);

  if (!pet) notFound();

  const [related, savedRow] = await Promise.all([
    db.pet.findMany({
      where: {
        status: "AVAILABLE",
        id: { not: pet.id },
        breedPrimary: pet.breedPrimary ?? undefined,
      },
      include: { media: { orderBy: { sortOrder: "asc" } } },
      take: 4,
    }),
    user
      ? db.savedPet.findUnique({
          where: { userId_petId: { userId: user.id, petId: pet.id } },
          select: { id: true },
        })
      : Promise.resolve(null),
  ]);

  // The gallery handles stills only; the video drives the hover preview on
  // cards and could later power an inline player here.
  const photos = pet.media
    .filter((m) => m.type === "PHOTO")
    .map((m) => ({ url: m.url, altText: m.altText }));

  const program = programForBreed(pet.breedPrimary);

  // One timeline from both record types, oldest first.
  const healthEvents: HealthEvent[] = [
    ...pet.vaccinations.map((v) => ({
      date: v.administeredAt,
      title: v.vaccine,
      body: v.notes ?? null,
    })),
    ...pet.medical.map((m) => ({
      date: m.recordedAt,
      title: m.title,
      body: m.notes ?? null,
    })),
  ].sort((a, b) => a.date.getTime() - b.date.getTime());

  const relatedCards = related.map((r) => {
    const rPhotos = r.media.filter((m) => m.type === "PHOTO");
    const rPrimary = rPhotos.find((m) => m.isPrimary) ?? rPhotos[0];
    const rVideo = r.media.find((m) => m.type === "VIDEO");
    return {
      id: r.id,
      slug: r.slug,
      name: r.name,
      breedPrimary: r.breedPrimary,
      breedSecondary: r.breedSecondary,
      ageMonths: r.ageMonths,
      size: r.size,
      isHouseTrained: r.isHouseTrained,
      shelterCity: r.shelterCity,
      shelterState: r.shelterState,
      status: r.status,
      primaryPhoto: rPrimary
        ? { url: rPrimary.url, altText: rPrimary.altText }
        : null,
      videoUrl: rVideo?.url ?? null,
      photoCount: rPhotos.length,
    };
  });

  const siteUrl = process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000";
  const jsonLd = petToJsonLd(
    {
      slug: pet.slug,
      name: pet.name,
      bio: pet.bio,
      breedPrimary: pet.breedPrimary,
      breedSecondary: pet.breedSecondary,
      sex: pet.sex,
      status: pet.status,
      adoptionFeeCents: pet.adoptionFeeCents,
      shelterCity: pet.shelterCity,
      shelterState: pet.shelterState,
      photos: photos.map((p) => ({ url: p.url })),
    },
    siteUrl,
  );

  return (
    <main className="grain flex-1">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />

      <VerificationBar />

      <nav aria-label="Breadcrumb" className="container pt-7">
        <Link
          href={
            pet.breedPrimary
              ? `/adopt?q=${encodeURIComponent(pet.breedPrimary)}`
              : "/adopt"
          }
          className="inline-flex items-center gap-1 text-sm text-ink-muted transition hover:text-ink"
        >
          <ChevronLeft className="h-4 w-4" />
          All available {pet.breedPrimary ? `${pet.breedPrimary}s` : "puppies"}
        </Link>
      </nav>

      {/* Hero — gallery beside the identity and reserve rail */}
      <section className="container py-8 md:py-12">
        {/* The gallery column used to be the wider of the two (1.15fr), which
            pushed the price, health list and enquiry CTA down and made the
            photo the loudest thing on a page whose job is to get the pack
            requested. The reserve rail now gets the greater share. */}
        <div className="grid gap-10 lg:grid-cols-[0.85fr_1fr] lg:gap-14">
          <div>
            <PetGallery photos={photos} petName={pet.name} />
            <p className="mt-4 rounded-2xl bg-teal-soft px-5 py-4 text-sm leading-relaxed text-teal-dark">
              Every photo is date-stamped and taken in our home — never stock.
              Ask for a live video of {pet.name} and we&rsquo;ll send one within
              24 hours.
            </p>
          </div>

          <PuppyReserveRail
            pet={{
              id: pet.id,
              slug: pet.slug,
              name: pet.name,
              breedPrimary: pet.breedPrimary,
              sex: pet.sex,
              color: pet.color,
              ageMonths: pet.ageMonths,
              status: pet.status,
              microchipId: pet.microchipId,
              isSaved: savedRow !== null,
            }}
          />
        </div>
      </section>

      {/*
        Everything below the hero used to be six full-bleed bands, four of them
        with `py-24` and a `text-6xl` heading — about four screens of scrolling
        before a visitor reached the littermates. Two of those bands duplicated
        pages that already exist (the process is /adoption-process; the licence
        is already in the bar at the top of this page), so they are gone rather
        than hidden. What is left is one readable block, the breed's honest
        downsides, and the vet record a click away.
      */}
      <section className="border-t border-ink/10">
        <div className="container grid gap-10 py-12 md:py-16 lg:grid-cols-[1fr_320px] lg:gap-16">
          <div className="space-y-6">
            {pet.bio ? (
              <p className="text-balance text-lg leading-relaxed md:text-xl">
                {pet.bio}
              </p>
            ) : null}
            {pet.temperamentNotes ? (
              <p className="leading-relaxed text-ink-muted">
                {pet.temperamentNotes}
              </p>
            ) : null}
          </div>

          {/* Compatibility was its own full section with a 4xl heading. It is
              four facts; it belongs beside the copy, not below it. */}
          <div>
            <h2 className="text-xs font-bold uppercase tracking-[0.2em] text-ink-muted">
              Lives well with
            </h2>
            <div className="mt-4">
              <CompatibilityGrid pet={pet} />
            </div>
          </div>
        </div>
      </section>

      {/* Collapsed, not deleted. The vet record is the thing this business
          competes on, but it is also forty-odd dated rows. */}
      <section className="border-t border-ink/10">
        <div className="container py-2">
          <DetailDisclosure
            title={`${pet.name}'s vet record`}
            summary={`${healthEvents.length} dated entries — every exam, vaccination and treatment.`}
          >
            {healthEvents.length > 0 ? (
              <ol className="space-y-4 border-l border-ink/10 pl-5">
                {healthEvents.map((event, i) => (
                  <li key={`${event.title}-${i}`} className="relative">
                    <span
                      aria-hidden
                      className="absolute -left-[1.4rem] top-2 h-1.5 w-1.5 rounded-full bg-ink/25"
                    />
                    <p className="text-xs uppercase tracking-[0.14em] text-ink-muted">
                      {new Intl.DateTimeFormat("en-US", {
                        month: "short",
                        day: "numeric",
                        year: "numeric",
                      }).format(event.date)}
                    </p>
                    <p className="mt-0.5 font-medium">{event.title}</p>
                    {event.body ? (
                      <p className="mt-1 text-sm leading-relaxed text-ink-muted">
                        {event.body}
                      </p>
                    ) : null}
                  </li>
                ))}
              </ol>
            ) : (
              <p className="text-sm text-ink-muted">
                Records are added as {pet.name} is seen. Ask us for the current
                file any time.
              </p>
            )}
          </DetailDisclosure>

          <DetailDisclosure
            title="How reserving works"
            summary="Five steps. No money changes hands until step three."
          >
            <p className="max-w-2xl leading-relaxed text-ink-muted">
              Apply, meet {pet.name} on a video call, then reserve with a
              refundable deposit. Nothing is charged before the call, and the
              deposit is returnable in full for fourteen days.
            </p>
            <Link
              href="/adoption-process"
              className="mt-4 inline-block text-sm font-medium text-terracotta-dark underline-offset-4 hover:underline"
            >
              Read the full process →
            </Link>
          </DetailDisclosure>
        </div>
      </section>

      {/* Stays visible and uncollapsed on purpose. Putting the downsides
          behind a click would make the candour decorative. */}
      {program ? (
        <section className="border-t border-ink/10 bg-sage">
          <div className="container py-12 md:py-16">
            <h2 className="font-display text-2xl tracking-tight md:text-3xl">
              Before you reserve a {program.breed}
            </h2>
            <p className="mt-2 max-w-2xl text-sm leading-relaxed text-ink-soft">
              We would rather lose the sale than place a puppy in a home that
              was never told the truth.
            </p>
            <ul className="mt-8 grid gap-x-10 gap-y-5 md:grid-cols-2">
              {program.realityCheck.map((item) => (
                <li key={item.title}>
                  <h3 className="text-sm font-semibold">{item.title}</h3>
                  <p className="mt-1 text-sm leading-relaxed text-ink-soft">
                    {item.body}
                  </p>
                </li>
              ))}
            </ul>
          </div>
        </section>
      ) : null}

      {/* The form lives on its own page; this is the handoff. Slimmed right
          down — the reserve rail in the hero carries the same call to action,
          and this one only has to catch someone who scrolled past it. */}
      <section className="border-t border-ink/10 bg-cream-50">
        <div className="container flex flex-col items-start gap-4 py-10 md:flex-row md:items-center md:justify-between md:py-12">
          <div>
            <h2 className="font-display text-2xl tracking-tight md:text-3xl">
              Ask for {pet.name}&rsquo;s information pack
            </h2>
            <p className="mt-1 text-sm text-ink-muted">
              Full price, vet records, both parents&rsquo; testing and the
              contract — by email, in about two minutes. No card.
            </p>
          </div>
          <Link
            href={`/adopt/${pet.slug}/request`}
            className="flex-shrink-0"
          >
            <Button size="lg">Request the pack</Button>
          </Link>
        </div>
      </section>

      {relatedCards.length > 0 ? (
        <section className="border-t border-ink/10 bg-cream-50">
          <div className="container py-16 md:py-20">
            <div className="flex flex-wrap items-end justify-between gap-4">
              <h2 className="font-display text-3xl tracking-tight md:text-4xl">
                {pet.name}&rsquo;s littermates
              </h2>
              <Link
                href="/adopt"
                className="text-sm font-medium text-terracotta-dark underline-offset-4 hover:underline"
              >
                See all four breeds →
              </Link>
            </div>
            <ul className="mt-10 grid grid-cols-2 gap-4 md:gap-6 lg:grid-cols-4">
              {relatedCards.map((p) => (
                <li key={p.slug}>
                  <PetCard pet={p} />
                </li>
              ))}
            </ul>
          </div>
        </section>
      ) : null}
    </main>
  );
}
