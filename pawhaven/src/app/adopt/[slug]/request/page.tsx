import Link from "next/link";
import Image from "next/image";
import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { ChevronLeft, FileText, Lock, ShieldCheck } from "lucide-react";
import { db } from "@/lib/db";
import { petPath, resolvePetSlug } from "@/lib/pet-url";
import { KENNEL, isKennelPlaceholder } from "@/lib/kennel";
import { programForBreed } from "@/lib/breed-programs";
import { formatPetAge } from "@/lib/utils";
import { PuppyPackForm } from "@/components/marketing/puppy-pack-form";
import { DELIVERY_STATES } from "@/lib/locations";
import { VerificationBar } from "@/components/marketing/verification-bar";

export const dynamic = "force-dynamic";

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
    select: { name: true, breedPrimary: true },
  }) : null;
  if (!pet) return { title: "Puppy not found" };
  return {
    title: `Request ${pet.name}'s information pack`,
    description: `Ask us for the full information pack on ${pet.name}, our ${pet.breedPrimary ?? "puppy"} — pricing, health records, contract and guarantees, emailed as a PDF.`,
    alternates: { canonical: `/adopt/${slug}/request` },
    // An enquiry form has no business in search results.
    robots: { index: false, follow: true },
  };
}

export default async function RequestPackPage({ params }: PageProps) {
  const { slug: param } = await params;
  const slug = await resolvePetSlug(param);
  if (!slug) notFound();

  const pet = await db.pet.findUnique({
    where: { slug },
    include: {
      media: {
        where: { type: "PHOTO" },
        orderBy: [{ isPrimary: "desc" }, { sortOrder: "asc" }],
        take: 1,
      },
    },
  });

  if (!pet) notFound();

  const photo = pet.media[0];
  const program = programForBreed(pet.breedPrimary);
  const identity = [
    pet.breedPrimary,
    pet.sex === "FEMALE" ? "Female" : pet.sex === "MALE" ? "Male" : null,
    pet.color,
    formatPetAge(pet.ageMonths),
  ]
    .filter(Boolean)
    .join("  ·  ");

  const contents = [
    "The full price, both payment options, and every optional cost",
    `${pet.name}'s complete vet record, with the clinic and licence number`,
    "Both parents' health testing results",
    "The contract and our written guarantees, in plain English",
    "Exactly how the reservation and handover work",
  ];

  return (
    <main className="grain flex-1">
      <VerificationBar />

      <nav aria-label="Breadcrumb" className="container pt-7">
        <Link
          href={petPath(pet)}
          className="inline-flex items-center gap-1 text-sm text-ink-muted transition hover:text-ink"
        >
          <ChevronLeft className="h-4 w-4" />
          Back to {pet.name}
        </Link>
      </nav>

      <section className="container py-8 md:py-12">
        <div className="grid gap-10 lg:grid-cols-[1fr_1.15fr] lg:gap-16">
          {/* Context rail — who this is about and what they will receive. */}
          <aside className="lg:sticky lg:top-24 lg:h-fit">
            <span className="text-xs font-bold uppercase tracking-[0.2em] text-ink-muted">
              Information pack
            </span>
            <h1 className="mt-3 font-display text-4xl leading-[1.02] tracking-tight md:text-5xl">
              Everything about {pet.name}, in one PDF.
            </h1>

            <div className="mt-8 flex items-center gap-4 rounded-3xl border border-ink/10 bg-cream-50 p-4">
              <div className="relative h-24 w-24 flex-shrink-0 overflow-hidden rounded-2xl bg-cream-200">
                {photo ? (
                  <Image
                    src={photo.url}
                    alt={photo.altText ?? pet.name}
                    fill
                    sizes="96px"
                    className="object-cover"
                  />
                ) : null}
              </div>
              <div className="min-w-0">
                <p className="font-display text-2xl tracking-tight">
                  {pet.name}
                </p>
                <p className="mt-1 text-sm text-ink-muted">{identity}</p>
              </div>
            </div>

            <h2 className="mt-10 flex items-center gap-2 text-xs font-bold uppercase tracking-[0.2em] text-ink-muted">
              <FileText className="h-4 w-4" />
              What&rsquo;s in it
            </h2>
            <ul className="mt-4 space-y-3">
              {contents.map((item) => (
                <li key={item} className="flex items-start gap-2.5 text-sm">
                  <ShieldCheck className="mt-0.5 h-4 w-4 flex-shrink-0 text-sage-dark" />
                  <span className="text-ink-soft">{item}</span>
                </li>
              ))}
            </ul>

            <div className="mt-8 flex items-start gap-2.5 rounded-2xl bg-teal-soft px-5 py-4 text-sm leading-relaxed text-teal-dark">
              <Lock className="mt-0.5 h-4 w-4 flex-shrink-0" />
              <span>
                We use your details to send this pack and to answer you — that
                is all. No card is taken, nothing is reserved, and we never sell
                or share your information. Reply &ldquo;stop&rdquo; and we will
                not contact you again.
              </span>
            </div>

            <p className="mt-6 text-sm text-ink-muted">
              {isKennelPlaceholder("phone") ? (
                <>
                  Questions first? Email{" "}
                  <a
                    href={`mailto:${KENNEL.inboxEmail}`}
                    className="font-semibold text-ink underline-offset-4 hover:underline"
                  >
                    {KENNEL.inboxEmail}
                  </a>
                </>
              ) : (
                <>
                  Would rather talk? Call{" "}
                  <a
                    href={`tel:${KENNEL.phone.replace(/[^\d+]/g, "")}`}
                    className="font-semibold text-ink underline-offset-4 hover:underline"
                  >
                    {KENNEL.phone}
                  </a>
                </>
              )}
              .
            </p>
          </aside>

          <div>
            {/* A reserved or sold puppy cannot start a new sale. The action
                refuses it too; this just says so before the visitor types. */}
            {pet.status === "AVAILABLE" ? (
              <PuppyPackForm
                petSlug={pet.slug}
                petName={pet.name}
                breed={pet.breedPrimary ?? "dog"}
                priceCents={pet.adoptionFeeCents}
                realityCheck={program?.realityCheck}
                states={DELIVERY_STATES.map((s) => ({ abbr: s.abbr, name: s.name }))}
              />
            ) : (
              <div className="rounded-3xl border border-ink/10 bg-cream-50 p-6 text-center sm:p-8">
                <p className="font-display text-2xl tracking-tight">
                  {pet.name} has been reserved.
                </p>
                <p className="mt-2 text-sm text-ink-muted">
                  Another family has a deposit on {pet.name}. Have a look at
                  the puppies available now, or join the waitlist for the next
                  litter.
                </p>
                <div className="mt-5 flex flex-wrap justify-center gap-2">
                  <Link
                    href="/adopt"
                    className="inline-flex h-11 items-center rounded-full bg-ink px-5 text-sm font-medium text-cream-50 transition hover:bg-ink-soft"
                  >
                    See available puppies
                  </Link>
                  <Link
                    href={`/contact?subject=${encodeURIComponent(`Waitlist — ${pet.breedPrimary ?? "puppy"}`)}`}
                    className="inline-flex h-11 items-center rounded-full border border-ink/15 px-5 text-sm font-medium transition hover:border-ink/40"
                  >
                    Join the waitlist
                  </Link>
                </div>
              </div>
            )}
          </div>
        </div>
      </section>
    </main>
  );
}
