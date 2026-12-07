import Link from "next/link";
import Image from "next/image";
import type { Metadata } from "next";
import { ArrowRight, Heart, Stethoscope, Users } from "lucide-react";
import { PageHero } from "@/components/marketing/page-hero";
import { Button } from "@/components/ui/button";
import { KENNEL, homeBase, isKennelPlaceholder, licenceLine } from "@/lib/kennel";
import { db } from "@/lib/db";
import { BREED_PROGRAMS } from "@/lib/breed-programs";
import { SITE, breadcrumbJsonLd } from "@/lib/seo";
import { JsonLd } from "@/components/seo/json-ld";

export const metadata: Metadata = {
  title: `About ${KENNEL.name}: Home-Raised Puppies`,
  description:
    "How we raise French Bulldog, Cavapoo, Poodle and Dachshund puppies at home: the health tests every parent passes, our guarantees, and nationwide delivery.",
  alternates: { canonical: "/about" },
};

const VALUES = [
  {
    icon: Stethoscope,
    title: "Tested before every mating",
    body: "Every parent is health tested for the problems its breed is known for — heart, eyes, knees, hips, and a full DNA panel — and results come from the testing body, not from us.",
  },
  {
    icon: Heart,
    title: "The downsides, up front",
    body: "Each breed page lists what that breed will need from you, including the parts other listings leave out. We would rather lose a sale than surprise a family.",
  },
  {
    icon: Users,
    title: "For the dog's whole life",
    body: "A 10-day health guarantee, a 2-year genetic guarantee, and a lifetime take-back: if you can ever no longer keep the dog, they come back to us at no fee.",
  },
];

// Dynamic like the other pages that read the DB, so builds never need it.
// Cached and rebuilt at most every 5 minutes; admin edits revalidate it at once.
export const revalidate = 300;

// The stock photo this page used showed a cat, on a dog breeder's About page.
const FALLBACK_PHOTO =
  "https://images.unsplash.com/photo-1450778869180-41d0601e046e?auto=format&fit=crop&w=1600&q=90";

export default async function AboutPage() {
  // One of our own puppies, not a stock image.
  const photo = await db.petMedia.findFirst({
    where: { type: "PHOTO", isPrimary: true, pet: { status: "AVAILABLE" } },
    orderBy: { pet: { createdAt: "desc" } },
    select: { url: true, pet: { select: { name: true, breedPrimary: true } } },
  });

  return (
    <main className="grain flex-1">
      <JsonLd
        id="breadcrumbs"
        data={breadcrumbJsonLd([
          { name: "Home", url: SITE.url },
          { name: "About", url: `${SITE.url}/about` },
        ])}
      />
      <PageHero
        eyebrow="About us"
        title={isKennelPlaceholder("usdaLicence") ? "A small home breeder of French Bulldogs, Cavapoos and" : "A small, licensed breeder of French Bulldogs, Cavapoos and"}
        accent="Poodles."
        description="We raise four breeds in our home, health test every parent before a mating, and deliver puppies to all 50 states. Every puppy leaves with a written guarantee, and we would rather lose a sale than place a dog in a home that was never told the truth."
      />

      <section className="container py-12 md:py-20 lg:py-24">
        <div className="grid gap-12 lg:grid-cols-[1.1fr_1fr] lg:items-center lg:gap-20">
          <div>
            <span className="text-xs uppercase tracking-[0.18em] text-ink-muted">
              How we breed
            </span>
            <h2 className="mt-4 font-display text-4xl leading-tight tracking-tight md:text-5xl">
              Four breeds, raised at {""}
              <em className="italic text-terracotta">home.</em>
            </h2>
            <p className="mt-5 text-base leading-relaxed text-ink-muted md:mt-6 md:text-lg">
              Our French Bulldog, Cavapoo, Poodle and Dachshund puppies are born and raised
              in our home{homeBase() ? ` in ${homeBase()}` : ""}, not a kennel block. We keep the
              list to four breeds on purpose: testing every parent properly
              before a mating is not something you can do across a dozen.
            </p>
            <p className="mt-4 text-base leading-relaxed text-ink-muted md:text-lg">
              {licenceLine(" and ") ? `We hold ${licenceLine(" and ")}. ` : ""}Puppies go home to all 50 states — driven
              to the door by one of us, or flown in the cabin with a flight
              nanny — and never as cargo.
            </p>
          </div>
          <div className="relative aspect-[4/5] overflow-hidden rounded-[2.5rem] bg-cream-200 shadow-[0_30px_60px_-30px_rgba(17,17,15,0.25)]">
            <Image
              src={photo?.url ?? FALLBACK_PHOTO}
              alt={
                photo
                  ? `${photo.pet.name}, one of our ${photo.pet.breedPrimary ?? ""} puppies`.replace("  ", " ")
                  : "A puppy at home"
              }
              fill
              sizes="(max-width: 1024px) 100vw, 45vw"
              className="object-cover"
            />
          </div>
        </div>
      </section>

      <section className="border-t border-ink/10 bg-cream-50/60">
        <div className="container py-12 md:py-20 lg:py-24">
          <h2 className="font-display text-4xl tracking-tight md:text-5xl">
            What we believe.
          </h2>
          <ul className="mt-12 grid gap-px overflow-hidden rounded-3xl border border-ink/10 bg-ink/10 md:grid-cols-3">
            {VALUES.map((v) => (
              <li
                key={v.title}
                className="flex flex-col gap-4 bg-cream-50 p-7 md:p-8"
              >
                <span className="grid h-10 w-10 place-items-center rounded-full bg-cream-200 text-ink">
                  <v.icon className="h-4 w-4" aria-hidden />
                </span>
                <h3 className="font-display text-2xl tracking-tight">
                  {v.title}
                </h3>
                <p className="text-ink-muted">{v.body}</p>
              </li>
            ))}
          </ul>
        </div>
      </section>

      <section className="border-t border-ink/10">
        <div className="container py-12 md:py-20 lg:py-24">
          <h2 className="font-display text-4xl tracking-tight md:text-5xl">
            Looking for a puppy?
          </h2>
          <ul className="mt-10 grid gap-6 md:grid-cols-3">
            {BREED_PROGRAMS.map((b) => (
              <li key={b.slug}>
                <Link
                  href={`/breeds/${b.slug}`}
                  className="group flex h-full flex-col rounded-3xl border border-ink/10 bg-cream-50 p-7 transition hover:-translate-y-0.5 hover:border-ink/30"
                >
                  <h3 className="font-display text-2xl tracking-tight">
                    {b.breed} puppies
                  </h3>
                  <p className="mt-2 flex-1 text-ink-muted">{b.tagline}</p>
                  <span className="mt-5 inline-flex items-center gap-1 text-sm font-medium underline-offset-4 group-hover:underline">
                    Health testing, size &amp; costs <ArrowRight className="h-4 w-4" />
                  </span>
                </Link>
              </li>
            ))}
          </ul>
          <div className="mt-12 flex flex-wrap justify-center gap-3">
            <Link href="/adopt">
              <Button size="lg">See available puppies</Button>
            </Link>
            <Link href="/contact">
              <Button size="lg" variant="outline">Get in touch</Button>
            </Link>
          </div>
        </div>
      </section>
    </main>
  );
}
