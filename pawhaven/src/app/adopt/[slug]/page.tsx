import Link from "next/link";
import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { ChevronLeft, Stethoscope, Syringe } from "lucide-react";
import { db } from "@/lib/db";
import { petToJsonLd } from "@/lib/jsonld";
import { PetGallery } from "@/components/marketing/pet-gallery";
import { PetStatsGrid } from "@/components/marketing/pet-stats-grid";
import { CompatibilityGrid } from "@/components/marketing/compatibility-grid";
import { HoldBanner } from "@/components/marketing/hold-banner";
import { ApplyCard } from "@/components/marketing/apply-card";
import { PetCard } from "@/components/marketing/pet-card";
import { Badge } from "@/components/ui/badge";

export const dynamic = "force-dynamic";

interface PageProps {
  params: Promise<{ slug: string }>;
}

const statusBadge: Record<
  string,
  { label: string; variant: "sage" | "warning" | "muted" | "terracotta" }
> = {
  AVAILABLE: { label: "Available", variant: "sage" },
  PENDING: { label: "Pending", variant: "warning" },
  MEDICAL_HOLD: { label: "Medical hold", variant: "warning" },
  INTAKE: { label: "Just arrived", variant: "muted" },
  FOSTERED: { label: "In foster home", variant: "muted" },
  ADOPTED: { label: "Adopted", variant: "muted" },
};

export async function generateMetadata({
  params,
}: PageProps): Promise<Metadata> {
  const { slug } = await params;
  const pet = await db.pet.findUnique({
    where: { slug },
    select: { name: true, bio: true, breedPrimary: true },
  });
  if (!pet) return { title: "Pet not found" };
  const description =
    pet.bio?.slice(0, 160) ??
    `Meet ${pet.name}, a ${pet.breedPrimary ?? "rescue"} looking for a forever home in the United States.`;
  return {
    title: `${pet.name} · adopt this dog`,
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
  const pet = await db.pet.findUnique({
    where: { slug },
    include: {
      media: { orderBy: [{ isPrimary: "desc" }, { sortOrder: "asc" }] },
      vaccinations: { orderBy: { administeredAt: "desc" }, take: 6 },
      medical: { orderBy: { recordedAt: "desc" }, take: 4 },
    },
  });

  if (!pet) notFound();

  const related = await db.pet.findMany({
    where: {
      status: "AVAILABLE",
      id: { not: pet.id },
      OR: [
        { size: pet.size },
        { breedPrimary: pet.breedPrimary ?? undefined },
      ],
    },
    include: { media: { where: { isPrimary: true }, take: 1 } },
    take: 4,
  });

  const photos = pet.media.map((m) => ({
    url: m.url,
    altText: m.altText,
  }));

  const relatedCards = related.map((r) => ({
    id: r.id,
    slug: r.slug,
    name: r.name,
    breedPrimary: r.breedPrimary,
    breedSecondary: r.breedSecondary,
    ageMonths: r.ageMonths,
    size: r.size,
    adoptionFeeCents: r.adoptionFeeCents,
    isHouseTrained: r.isHouseTrained,
    shelterCity: r.shelterCity,
    shelterState: r.shelterState,
    primaryPhoto: r.media[0]
      ? { url: r.media[0].url, altText: r.media[0].altText }
      : null,
  }));

  const status = statusBadge[pet.status] ?? statusBadge.AVAILABLE;
  const breed =
    [pet.breedPrimary, pet.breedSecondary].filter(Boolean).join(" · ") ||
    "Mixed breed";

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
      photos: pet.media.map((m) => ({ url: m.url })),
    },
    siteUrl,
  );

  return (
    <main className="grain flex-1">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />

      <nav aria-label="Breadcrumb" className="container pt-8">
        <Link
          href="/adopt"
          className="inline-flex items-center gap-1 text-sm text-ink-muted transition hover:text-ink"
        >
          <ChevronLeft className="h-4 w-4" />
          All available dogs
        </Link>
      </nav>

      <section className="container py-10 md:py-14">
        <div className="grid gap-12 lg:grid-cols-[1.05fr_1fr] lg:gap-16">
          <div>
            <PetGallery photos={photos} petName={pet.name} />
          </div>

          <div className="flex flex-col gap-8">
            <header>
              <div className="flex items-center gap-3">
                <Badge variant={status.variant}>{status.label}</Badge>
                {pet.isHouseTrained ? (
                  <Badge variant="sage">House-trained</Badge>
                ) : null}
                {pet.hasSpecialNeeds ? (
                  <Badge variant="terracotta">Special needs</Badge>
                ) : null}
              </div>
              <h1 className="mt-4 font-display text-6xl leading-[0.95] tracking-tight md:text-7xl">
                {pet.name}
              </h1>
              <p className="mt-3 text-lg text-ink-muted">{breed}</p>
            </header>

            <HoldBanner pet={pet} />

            <div className="lg:hidden">
              <ApplyCard pet={pet} />
            </div>

            {pet.bio ? (
              <section>
                <h2 className="text-xs uppercase tracking-[0.16em] text-ink-muted">
                  About {pet.name}
                </h2>
                <p className="mt-3 text-balance text-lg leading-relaxed text-ink md:text-xl">
                  {pet.bio}
                </p>
              </section>
            ) : null}

            {pet.temperamentNotes ? (
              <section>
                <h2 className="text-xs uppercase tracking-[0.16em] text-ink-muted">
                  Temperament
                </h2>
                <p className="mt-3 text-ink leading-relaxed">
                  {pet.temperamentNotes}
                </p>
              </section>
            ) : null}

            <section className="hidden lg:block">
              <ApplyCard pet={pet} />
            </section>
          </div>
        </div>
      </section>

      <section className="border-t border-ink/10 bg-cream-50/60">
        <div className="container py-16 md:py-20">
          <h2 className="font-display text-3xl tracking-tight md:text-4xl">
            The basics
          </h2>
          <div className="mt-8">
            <PetStatsGrid pet={pet} />
          </div>
        </div>
      </section>

      <section className="border-t border-ink/10">
        <div className="container py-16 md:py-20">
          <h2 className="font-display text-3xl tracking-tight md:text-4xl">
            Lives well with…
          </h2>
          <div className="mt-8">
            <CompatibilityGrid pet={pet} />
          </div>
        </div>
      </section>

      {pet.vaccinations.length > 0 || pet.medical.length > 0 ? (
        <section className="border-t border-ink/10 bg-cream-50/60">
          <div className="container py-16 md:py-20">
            <h2 className="font-display text-3xl tracking-tight md:text-4xl">
              Health & care
            </h2>
            <div className="mt-8 grid gap-6 md:grid-cols-2">
              {pet.vaccinations.length > 0 ? (
                <RecordList
                  icon={Syringe}
                  title="Vaccinations"
                  items={pet.vaccinations.map((v) => ({
                    primary: v.vaccine,
                    secondary: new Intl.DateTimeFormat("en-US", {
                      month: "short",
                      day: "numeric",
                      year: "numeric",
                    }).format(v.administeredAt),
                  }))}
                />
              ) : null}
              {pet.medical.length > 0 ? (
                <RecordList
                  icon={Stethoscope}
                  title="Medical notes"
                  items={pet.medical.map((m) => ({
                    primary: m.title,
                    secondary: m.notes ?? undefined,
                  }))}
                />
              ) : null}
            </div>
          </div>
        </section>
      ) : null}

      {relatedCards.length > 0 ? (
        <section className="border-t border-ink/10">
          <div className="container py-16 md:py-20">
            <div className="flex items-end justify-between">
              <h2 className="font-display text-3xl tracking-tight md:text-4xl">
                Other dogs you might love
              </h2>
              <Link
                href="/adopt"
                className="text-sm font-medium underline-offset-4 hover:underline"
              >
                See all
              </Link>
            </div>
            <ul className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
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

function RecordList({
  icon: Icon,
  title,
  items,
}: {
  icon: React.ElementType;
  title: string;
  items: { primary: string; secondary?: string }[];
}) {
  return (
    <div className="rounded-3xl border border-ink/10 bg-cream-50 p-6 md:p-8">
      <div className="flex items-center gap-3">
        <span className="grid h-9 w-9 place-items-center rounded-full bg-cream-200 text-ink">
          <Icon className="h-4 w-4" aria-hidden />
        </span>
        <h3 className="font-display text-xl tracking-tight">{title}</h3>
      </div>
      <ul className="mt-5 flex flex-col divide-y divide-ink/10">
        {items.map((it, i) => (
          <li key={i} className="flex items-start justify-between gap-3 py-3">
            <span className="text-ink">{it.primary}</span>
            {it.secondary ? (
              <span className="text-right text-sm text-ink-muted">
                {it.secondary}
              </span>
            ) : null}
          </li>
        ))}
      </ul>
    </div>
  );
}
