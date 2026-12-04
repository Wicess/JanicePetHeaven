import Link from "next/link";
import { BREED_PROGRAMS } from "@/lib/breed-programs";
import { refreshBreedPrograms } from "@/lib/breed-programs-store";
import Image from "next/image";
import { notFound } from "next/navigation";
import { ChevronLeft, ExternalLink, Image as ImageIcon, Stethoscope } from "lucide-react";
import { db } from "@/lib/db";
import { PetForm } from "@/components/admin/pet-form";
import type { PetValues } from "@/lib/pet-schema";

export const metadata = { title: "Edit pet" };
export const dynamic = "force-dynamic";

interface PageProps {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ created?: string }>;
}

export default async function EditPetPage({ params, searchParams }: PageProps) {
  const { id } = await params;
  const sp = await searchParams;

  const pet = await db.pet.findUnique({
    where: { id },
    include: {
      media: { orderBy: [{ isPrimary: "desc" }, { sortOrder: "asc" }], take: 1 },
      _count: {
        select: {
          applications: true,
          medical: true,
          vaccinations: true,
          media: true,
        },
      },
    },
  });
  if (!pet) notFound();

  const initial: Partial<PetValues> & { id: string } = {
    id: pet.id,
    slug: pet.slug,
    name: pet.name,
    status: pet.status,
    intakeSource: pet.intakeSource,
    breedPrimary: pet.breedPrimary ?? "",
    breedSecondary: pet.breedSecondary ?? "",
    sex: pet.sex,
    ageMonths: pet.ageMonths ?? "",
    size: pet.size,
    weightLbs: pet.weightLbs ? Number(pet.weightLbs) : "",
    color: pet.color ?? "",
    bio: pet.bio ?? "",
    temperamentNotes: pet.temperamentNotes ?? "",
    energyLevel: pet.energyLevel,
    goodWithKids: pet.goodWithKids,
    goodWithDogs: pet.goodWithDogs,
    goodWithCats: pet.goodWithCats,
    isHouseTrained: pet.isHouseTrained,
    hasSpecialNeeds: pet.hasSpecialNeeds,
    specialNeedsNotes: pet.specialNeedsNotes ?? "",
    adoptionFeeCents: pet.adoptionFeeCents,
    microchipId: pet.microchipId ?? "",
    isSpayedNeutered: pet.isSpayedNeutered,
    shelterCity: pet.shelterCity ?? "",
    shelterState: pet.shelterState ?? "",
    shelterZip: pet.shelterZip ?? "",
    holdUntil: pet.holdUntil
      ? pet.holdUntil.toISOString().slice(0, 10)
      : "",
  };

  return (
    <div className="container py-10 md:py-14">
      <Link
        href="/admin/pets"
        className="inline-flex items-center gap-1 text-sm text-ink-muted transition hover:text-ink"
      >
        <ChevronLeft className="h-4 w-4" />
        Back to puppies
      </Link>

      {sp.created ? (
        <p className="mt-6 rounded-2xl border border-sage-dark/30 bg-sage/15 px-4 py-3 text-sm text-sage-dark">
          Pet record created. Add a photo and any medical history below.
        </p>
      ) : null}

      <header className="mt-6 flex flex-wrap items-end justify-between gap-6">
        <div className="flex items-center gap-5">
          <div className="relative h-20 w-20 overflow-hidden rounded-2xl bg-cream-200">
            {pet.media[0] ? (
              <Image
                src={pet.media[0].url}
                alt={pet.media[0].altText ?? pet.name}
                fill
                sizes="80px"
                className="object-cover"
              />
            ) : null}
          </div>
          <div>
            <span className="text-xs uppercase tracking-[0.18em] text-ink-muted">
              Editing
            </span>
            <h1 className="mt-1 font-display text-4xl tracking-tight md:text-5xl">
              {pet.name}
            </h1>
            <p className="mt-1 text-sm text-ink-muted">
              {pet._count.applications} application
              {pet._count.applications === 1 ? "" : "s"} ·{" "}
              {pet._count.media} photo{pet._count.media === 1 ? "" : "s"} ·{" "}
              {pet._count.medical + pet._count.vaccinations} medical{" "}
              {pet._count.medical + pet._count.vaccinations === 1
                ? "record"
                : "records"}
            </p>
          </div>
        </div>
        <Link
          href={`/adopt/${pet.slug}`}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center gap-1 text-sm text-ink-muted transition hover:text-ink"
        >
          View public page <ExternalLink className="h-3.5 w-3.5" />
        </Link>
      </header>

      <div className="mt-8 flex flex-wrap gap-2">
        <Link
          href={`/admin/pets/${pet.id}/photos`}
          className="inline-flex items-center gap-2 rounded-full border border-ink/10 bg-cream-50 px-4 py-2 text-sm font-medium text-ink transition hover:border-ink/30"
        >
          <ImageIcon className="h-4 w-4" /> Photos
        </Link>
        <Link
          href={`/admin/pets/${pet.id}/medical`}
          className="inline-flex items-center gap-2 rounded-full border border-ink/10 bg-cream-50 px-4 py-2 text-sm font-medium text-ink transition hover:border-ink/30"
        >
          <Stethoscope className="h-4 w-4" /> Medical
        </Link>
      </div>

      <div className="mt-10">
        <PetForm pet={initial} breedOptions={(await refreshBreedPrograms(), BREED_PROGRAMS).map((b) => b.breed)} />
      </div>
    </div>
  );
}
