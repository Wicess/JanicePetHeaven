import Link from "next/link";
import Image from "next/image";
import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { ChevronLeft, ShieldCheck } from "lucide-react";
import { db } from "@/lib/db";
import { ApplyForm } from "@/components/marketing/apply-form";
import { formatCurrency, formatPetAge } from "@/lib/utils";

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
    select: { name: true },
  });
  return {
    title: pet ? `Apply to adopt ${pet.name}` : "Apply to adopt",
    robots: { index: false },
  };
}

export default async function ApplyPage({ params }: PageProps) {
  const { slug } = await params;
  const pet = await db.pet.findUnique({
    where: { slug },
    include: { media: { where: { isPrimary: true }, take: 1 } },
  });
  if (!pet) notFound();

  return (
    <main className="grain flex-1">
      <div className="container py-10 md:py-14">
        <Link
          href={`/adopt/${pet.slug}`}
          className="inline-flex items-center gap-1 text-sm text-ink-muted transition hover:text-ink"
        >
          <ChevronLeft className="h-4 w-4" />
          Back to {pet.name}&apos;s profile
        </Link>

        <div className="mt-8 grid gap-12 lg:grid-cols-[1fr_320px] lg:gap-16">
          <div className="rounded-[2rem] border border-ink/10 bg-cream-50 p-6 md:p-10">
            <header className="border-b border-ink/10 pb-8">
              <span className="text-xs uppercase tracking-[0.18em] text-ink-muted">
                Adoption application
              </span>
              <h1 className="mt-3 max-w-2xl font-display text-4xl leading-[0.95] tracking-tight md:text-5xl">
                Let&apos;s see if you&apos;re the right fit for{" "}
                <em className="italic text-terracotta">{pet.name}</em>.
              </h1>
              <p className="mt-4 max-w-xl text-ink-muted">
                Five quick steps. Your answers save automatically as you go,
                so you can come back if life interrupts.
              </p>
            </header>

            <div className="mt-10">
              <ApplyForm petSlug={pet.slug} petName={pet.name} />
            </div>
          </div>

          <aside className="hidden lg:block">
            <div className="sticky top-24 flex flex-col gap-6">
              <div className="overflow-hidden rounded-[2rem] border border-ink/10 bg-cream-50">
                <div className="relative aspect-[4/5] bg-cream-200">
                  {pet.media[0] ? (
                    <Image
                      src={pet.media[0].url}
                      alt={pet.media[0].altText ?? pet.name}
                      fill
                      sizes="320px"
                      className="object-cover"
                    />
                  ) : null}
                </div>
                <div className="p-5">
                  <p className="font-display text-2xl tracking-tight">
                    {pet.name}
                  </p>
                  <p className="text-sm text-ink-muted">
                    {[pet.breedPrimary, pet.breedSecondary]
                      .filter(Boolean)
                      .join(" · ") || "Mixed breed"}
                  </p>
                  <div className="mt-3 flex flex-wrap gap-1.5 text-xs text-ink-muted">
                    <span className="rounded-full bg-cream-200 px-2.5 py-1">
                      {formatPetAge(pet.ageMonths)}
                    </span>
                    <span className="rounded-full bg-cream-200 px-2.5 py-1">
                      Fee {formatCurrency(pet.adoptionFeeCents)}
                    </span>
                  </div>
                </div>
              </div>

              <div className="rounded-3xl border border-ink/10 bg-cream-50 p-6">
                <div className="flex items-center gap-3">
                  <span className="grid h-9 w-9 place-items-center rounded-full bg-sage/30 text-sage-dark">
                    <ShieldCheck className="h-4 w-4" />
                  </span>
                  <p className="font-display text-base tracking-tight">
                    What we do with this
                  </p>
                </div>
                <p className="mt-3 text-sm text-ink-muted">
                  Your answers help us match you with the right dog. We share
                  them only with the foster and adoption team — never sold or
                  used for marketing.
                </p>
              </div>
            </div>
          </aside>
        </div>
      </div>
    </main>
  );
}
