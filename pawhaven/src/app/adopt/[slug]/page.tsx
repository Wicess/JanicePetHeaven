import Link from "next/link";
import { notFound, permanentRedirect } from "next/navigation";
import type { Metadata } from "next";
import { raisedIn, usd } from "@/lib/seo-copy";
import { article, fitSentences, lookLines, lookPhrase, parseLook } from "@/lib/puppy-look";
import { KENNEL } from "@/lib/kennel";
import { ChevronLeft } from "lucide-react";
import { db } from "@/lib/db";
import { petToJsonLd } from "@/lib/jsonld";
import { SITE, breadcrumbJsonLd } from "@/lib/seo";
import { programForBreed } from "@/lib/breed-programs";
import { PetGallery } from "@/components/marketing/pet-gallery";
import { PetCard } from "@/components/marketing/pet-card";
import { VerificationBar } from "@/components/marketing/verification-bar";
import { PuppyReserveRail } from "@/components/marketing/puppy-reserve-rail";
import { PuppyBreedFacts } from "@/components/marketing/puppy-breed-facts";
import { PuppyTrustCards } from "@/components/marketing/puppy-trust-cards";
import { PuppyVerification } from "@/components/marketing/puppy-verification";
import { ReservationProcess } from "@/components/marketing/reservation-process";
import { faqsForBreed } from "@/lib/breed-faqs";
import { getBreedStats } from "@/lib/breed-stats";
import { petPhotoAlt, petVideoAlt } from "@/lib/photo-alt";
import { petPath, petUrlSlug, resolvePetSlug } from "@/lib/pet-url";

// Cached and rebuilt at most every 5 minutes; admin edits revalidate it at once.
export const revalidate = 300;
// Empty list: each page is built on its first visit, then served from cache.
export async function generateStaticParams() {
  return [];
}

interface PageProps {
  params: Promise<{ slug: string }>;
}

export async function generateMetadata({
  params,
}: PageProps): Promise<Metadata> {
  const { slug: param } = await params;
  const slug = await resolvePetSlug(param);
  const pet = slug ? await db.pet.findUnique({
    where: { slug },
    select: {
      slug: true,
      name: true,
      bio: true,
      breedPrimary: true,
      sex: true,
      ageMonths: true,
      weightLbs: true,
      color: true,
      status: true,
      adoptionFeeCents: true,
      goodWithKids: true,
      goodWithDogs: true,
      isHouseTrained: true,
    },
  }) : null;
  if (!pet) return { title: "Puppy not found", robots: { index: false } };

  /* Every listing gets its own title and description, built from its own
     facts. The title is the search phrase buyers type, in their order
     ("fluffy blue merle french bulldog puppy for sale"), then the puppy's
     name. The description opens with this puppy's age, sex, look, weight
     and price, then a line about its colour, coat, size or generation, so no two
     listings read alike. No brand: nobody searches it yet. */
  const breed = pet.breedPrimary ?? "Puppy";
  const look = parseLook(pet.color);
  const phrase = lookPhrase(breed, look);
  const sold = pet.status === "ADOPTED";
  const shortPhrase = lookPhrase(breed, { ...look, generation: null });
  const title = sold
    ? `${pet.name} – ${phrase} Puppy (Homed)`
    : [`${phrase} Puppy for Sale – ${pet.name}`, `${phrase} for Sale – ${pet.name}`, `${shortPhrase} for Sale – ${pet.name}`].find(
        (t) => t.length <= 60,
      ) ?? `${shortPhrase} for Sale – ${pet.name}`;

  const sex = pet.sex === "FEMALE" ? "female" : pet.sex === "MALE" ? "male" : "";
  const age = pet.ageMonths != null ? `${pet.ageMonths}-month-old` : "";
  // Lower-case the look for a sentence, but keep names that are proper nouns.
  const lookText = phrase
    .split(" ")
    .map((w) => (/^(Isabella|Blenheim|French|Bulldog|Cavapoo|Poodle|F\d+B*)$/.test(w) ? w : w.toLowerCase()))
    .join(" ");
  const lead = [age, sex, lookText].filter(Boolean).join(" ");
  const weight = pet.weightLbs != null ? Number(pet.weightLbs) : null;
  const price = KENNEL.publishPrices && pet.adoptionFeeCents > 0 && !sold ? usd(pet.adoptionFeeCents) : "";
  const traits = [
    pet.goodWithKids === "YES" && pet.goodWithDogs === "YES" ? "Good with kids and other dogs." : pet.goodWithKids === "YES" ? "Good with kids." : "",
    pet.isHouseTrained ? "Already house-trained." : "",
  ].join(" ");

  const description = sold
    ? fitSentences([
        `${pet.name}, our ${lookText}, has gone home.`,
        `See the ${breed} puppies for sale now, raised${raisedIn()} and delivered to all 50 states.`,
      ])
    : fitSentences([
        `${pet.name} is ${article(lead)} ${lead}${weight ? ` at ${weight} lb` : ""}${price ? `, ${price}` : ""}.`,
        ...lookLines(breed, look),
        traits.trim(),
        "Delivered to all 50 states, never cargo.",
      ]);

  return {
    title: { absolute: title },
    description,
    alternates: { canonical: petPath(pet) },
    openGraph: {
      title,
      description,
      url: petPath(pet),
      type: "website",
    },
  };
}

export default async function PetProfilePage({ params }: PageProps) {
  const { slug: param } = await params;
  const slug = await resolvePetSlug(param);
  if (!slug) notFound();

  const [pet] = await Promise.all([
    db.pet.findUnique({
      where: { slug },
      include: {
        media: { orderBy: [{ isPrimary: "desc" }, { sortOrder: "asc" }] },
      },
    }),
  ]);

  if (!pet) notFound();
  // Old or bare addresses ("/adopt/jazz", or words from before a colour fix)
  // move permanently to the one that describes the puppy now.
  if (petUrlSlug(pet) !== param) permanentRedirect(petPath(pet));

  const [related] = await Promise.all([
    db.pet.findMany({
      where: {
        status: "AVAILABLE",
        id: { not: pet.id },
        breedPrimary: pet.breedPrimary ?? undefined,
      },
      include: { media: { orderBy: { sortOrder: "asc" } } },
      take: 4,
    }),
  ]);

  // Structured data takes stills only — a video URL is not an image.
  const stills = pet.media.filter((m) => m.type === "PHOTO");
  const photos = stills.map((m, i) => ({ url: m.url, altText: petPhotoAlt(pet, i, stills.length) }));

  /*
   * The gallery gets the video too.
   *
   * Every puppy has a clip, and until now the page filtered it out entirely —
   * it only ever surfaced as a hover preview on a card, never on the page
   * where someone is actually deciding. It sits second, straight after the
   * lead photo, because a moving puppy is the most persuasive thing here and
   * burying it at position seven means most visitors never reach it.
   */
  const videos = pet.media.filter((m) => m.type === "VIDEO");
  const galleryMedia = [
    ...photos.slice(0, 1).map((p) => ({ ...p, type: "PHOTO" as const })),
    ...videos.map((v) => ({
      url: v.url,
      altText: petVideoAlt(pet),
      type: "VIDEO" as const,
    })),
    ...photos.slice(1).map((p) => ({ ...p, type: "PHOTO" as const })),
  ];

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
      color: r.color,
      ageMonths: r.ageMonths,
      size: r.size,
      isHouseTrained: r.isHouseTrained,
      shelterCity: r.shelterCity,
      shelterState: r.shelterState,
      status: r.status,
      primaryPhoto: rPrimary
        ? { url: rPrimary.url, altText: petPhotoAlt(r) }
        : null,
      videoUrl: rVideo?.url ?? null,
      photoCount: rPhotos.length,
    };
  });

  const siteUrl = SITE.url;
  const program = programForBreed(pet.breedPrimary);
  // For the price answer in the breed questions (prices are published).
  const breedStats = await getBreedStats();
  const crumbsLd = breadcrumbJsonLd([
    { name: "Home", url: siteUrl },
    program
      ? { name: `${program.breed} puppies for sale`, url: `${siteUrl}/breeds/${program.slug}` }
      : { name: "Puppies for sale", url: `${siteUrl}/adopt` },
    { name: pet.name, url: `${siteUrl}${petPath(pet)}` },
  ]);
  const jsonLd = petToJsonLd(
    {
      slug: pet.slug,
      name: pet.name,
      bio: pet.bio,
      breedPrimary: pet.breedPrimary,
      breedSecondary: pet.breedSecondary,
      color: pet.color,
      sex: pet.sex,
      status: pet.status,
      adoptionFeeCents: pet.adoptionFeeCents,
      shelterCity: pet.shelterCity,
      shelterState: pet.shelterState,
      photos: photos.map((p) => ({ url: p.url, caption: p.altText })),
    },
    siteUrl,
  );

  return (
    <main className="grain flex-1">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(crumbsLd) }}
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

      {/*
        Hero — the one peak on this page.

        It carried none of the system's atmosphere before: no dot-grid, no
        colour bloom, no matted photo, no mono micro-labels. Every device below
        is already used by the homepage hero; none of them is new here. The
        rest of the page stays quiet so this reads as the peak rather than
        competing with four other loud bands.
      */}
      <section className="relative isolate overflow-hidden">
        <div
          aria-hidden
          className="pointer-events-none absolute inset-0 -z-10 opacity-[0.05] [background-image:radial-gradient(circle,#11110F_1px,transparent_1px)] [background-size:22px_22px]"
        />
        <div
          aria-hidden
          className="pointer-events-none absolute -left-40 -top-24 -z-10 h-[420px] w-[420px] rounded-full bg-teal/20 [mask-image:radial-gradient(closest-side,#000,transparent)]"
        />
        <div
          aria-hidden
          className="pointer-events-none absolute -right-32 top-[26rem] -z-10 h-[460px] w-[460px] rounded-full bg-terracotta/15 [mask-image:radial-gradient(closest-side,#000,transparent)]"
        />

        <div className="container py-10 md:py-16">
          {/* Two equal columns. The gallery was capped at 27rem while the
              rail took the rest, which left the photo looking like a thumbnail
              next to a full-width column of text — and once colour, size,
              desexed and location came out of the spec grid there was no
              longer enough on the right to justify the extra width. */}
          {/* `grid-cols-1` is minmax(0,1fr), not the implicit `auto` track: the
              gallery's scrolling thumbnail strip has a min-content width of
              every thumbnail side by side, and an auto track grew to fit it,
              making the whole column 480px wide and clipped on a phone. */}
          <div className="grid grid-cols-1 items-start gap-10 lg:grid-cols-2 lg:gap-14">
            {/* Below lg the grid collapses to one column and the gallery would
                take the full container — a ~700px square on a tablet, which
                swallows the viewport before a word of the profile is visible.
                Capping and centring it keeps the photo generous on a phone and
                sane on a tablet; from lg the column governs again. */}
            <div className="mx-auto w-full min-w-0 max-w-[30rem] lg:max-w-none">
              {/* Unmounted and square-cut: the photo sits flush on the page,
                  no rounded mat or drop shadow. */}
              <PetGallery media={galleryMedia} petName={pet.name} />
              <p className="mt-5 flex items-start gap-2.5 font-mono text-[10px] uppercase leading-relaxed tracking-[0.14em] text-ink-muted">
                <span aria-hidden className="mt-1 h-px w-6 flex-shrink-0 bg-terracotta-dark/60" />
                <span>
                  Date-stamped, taken in our home — never stock. Ask for a live
                  video of {pet.name} and we send one within 24 hours.
                </span>
              </p>
            </div>

            <PuppyReserveRail
              pet={{
                id: pet.id,
                slug: pet.slug,
                name: pet.name,
                bio: pet.bio,
                temperamentNotes: pet.temperamentNotes,
                breedPrimary: pet.breedPrimary,
                breedSecondary: pet.breedSecondary,
                color: pet.color,
                sex: pet.sex,
                ageMonths: pet.ageMonths,
                goodWithKids: pet.goodWithKids,
                goodWithDogs: pet.goodWithDogs,
                goodWithCats: pet.goodWithCats,
                status: pet.status,
                microchipId: pet.microchipId,
                priceCents: pet.adoptionFeeCents,
                isSaved: false,
              }}
            />
          </div>
        </div>
      </section>

      {program ? (
        <PuppyBreedFacts
          petName={pet.name}
          program={program}
          faqs={faqsForBreed(program, breedStats.get(program.breed)).slice(0, 5)}
        />
      ) : null}

      <section className="border-t border-ink/10 bg-cream-100">
        <div className="container space-y-10 py-14 md:py-20">
          <PuppyTrustCards petName={pet.name} />
          <ReservationProcess petName={pet.name} />
          <PuppyVerification
            petName={pet.name}
            microchipId={pet.microchipId}
            program={program ?? undefined}
          />
        </div>
      </section>

      {relatedCards.length > 0 ? (
        <section className="border-t border-ink/10 bg-cream-50">
          <div className="container py-10 md:py-14">
            <div className="flex flex-wrap items-end justify-between gap-4">
              <h2 className="font-display text-3xl tracking-tight md:text-4xl">
                {pet.name}&rsquo;s littermates
              </h2>
              <Link
                href="/adopt"
                className="text-sm font-medium text-terracotta-dark underline-offset-4 hover:underline"
              >
                See all our breeds →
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
