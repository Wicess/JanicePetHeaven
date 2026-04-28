import Link from "next/link";
import Image from "next/image";
import { Badge } from "@/components/ui/badge";
import { SavePetButton } from "@/components/marketing/save-pet-button";
import { cn, formatCurrency, formatPetAge } from "@/lib/utils";

export interface PetCardData {
  id: string;
  slug: string;
  name: string;
  breedPrimary: string | null;
  breedSecondary: string | null;
  ageMonths: number | null;
  size: string;
  adoptionFeeCents: number;
  isHouseTrained: boolean;
  shelterCity: string | null;
  shelterState: string | null;
  primaryPhoto?: { url: string; altText: string | null } | null;
  isSaved?: boolean;
}

const sizeLabel: Record<string, string> = {
  TOY: "Toy",
  SMALL: "Small",
  MEDIUM: "Medium",
  LARGE: "Large",
  GIANT: "Giant",
};

export function PetCard({
  pet,
  className,
}: {
  pet: PetCardData;
  className?: string;
}) {
  const breed = [pet.breedPrimary, pet.breedSecondary]
    .filter(Boolean)
    .join(" · ");

  return (
    <Link
      href={`/adopt/${pet.slug}`}
      className={cn(
        "group relative flex flex-col overflow-hidden rounded-3xl border border-ink/10 bg-cream-50",
        "transition-[transform,border-color,box-shadow] duration-500 ease-out hover:-translate-y-1 hover:border-ink/25",
        className,
      )}
    >
      <div className="relative aspect-[4/5] overflow-hidden bg-cream-200">
        {pet.primaryPhoto ? (
          <Image
            src={pet.primaryPhoto.url}
            alt={pet.primaryPhoto.altText ?? pet.name}
            fill
            sizes="(max-width: 768px) 100vw, (max-width: 1280px) 33vw, 25vw"
            className="object-cover transition-transform duration-700 ease-out group-hover:scale-105"
          />
        ) : (
          <div className="grid h-full place-items-center text-ink-muted">
            no photo yet
          </div>
        )}
        <div className="absolute left-4 top-4 flex flex-wrap gap-1.5">
          {pet.isHouseTrained ? (
            <Badge variant="sage">House-trained</Badge>
          ) : null}
        </div>
        <SavePetButton
          petId={pet.id}
          petSlug={pet.slug}
          petName={pet.name}
          initialSaved={pet.isSaved ?? false}
          className="absolute right-4 top-4"
        />
      </div>

      <div className="flex flex-1 flex-col gap-3 p-5">
        <div className="flex items-start justify-between gap-3">
          <div>
            <h3 className="font-display text-2xl tracking-tight">{pet.name}</h3>
            <p className="text-sm text-ink-muted">
              {breed || "Mixed breed"}
            </p>
          </div>
          <span className="text-sm font-medium text-ink">
            {formatCurrency(pet.adoptionFeeCents)}
          </span>
        </div>
        <div className="mt-auto flex flex-wrap gap-1.5 text-xs text-ink-muted">
          <span className="rounded-full bg-cream-200 px-2.5 py-1">
            {formatPetAge(pet.ageMonths)}
          </span>
          <span className="rounded-full bg-cream-200 px-2.5 py-1">
            {sizeLabel[pet.size] ?? pet.size}
          </span>
          {pet.shelterCity ? (
            <span className="rounded-full bg-cream-200 px-2.5 py-1">
              {pet.shelterCity}
              {pet.shelterState ? `, ${pet.shelterState}` : ""}
            </span>
          ) : null}
        </div>
      </div>
    </Link>
  );
}
