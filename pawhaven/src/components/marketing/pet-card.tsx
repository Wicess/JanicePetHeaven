import Link from "next/link";
import Image from "next/image";
import { ArrowRight, Play } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { HoverVideo } from "@/components/marketing/hover-video";
import { SavePetButton } from "@/components/marketing/save-pet-button";
import { cn, formatPetAge } from "@/lib/utils";

export interface PetCardData {
  id: string;
  slug: string;
  name: string;
  breedPrimary: string | null;
  breedSecondary: string | null;
  ageMonths: number | null;
  size: string;
  isHouseTrained: boolean;
  shelterCity: string | null;
  shelterState: string | null;
  primaryPhoto?: { url: string; altText: string | null } | null;
  /** Plays on hover over the card image. Falls back to the still if absent. */
  videoUrl?: string | null;
  photoCount?: number;
  status?: string;
  isSaved?: boolean;
}

const statusBadge: Record<string, { label: string; className: string }> = {
  AVAILABLE: { label: "Available", className: "bg-sage text-ink" },
  PENDING: { label: "Reserved", className: "bg-cream-200 text-ink" },
  ADOPTED: { label: "Homed", className: "bg-ink text-cream-50" },
};

const sizeLabel: Record<string, string> = {
  TOY: "Toy",
  SMALL: "Small",
  MEDIUM: "Medium",
  LARGE: "Large",
  GIANT: "Giant",
};

// Cycle on-brand backdrops so the grid feels editorial without going off-palette.
const BACKDROPS = [
  "bg-sage/25",
  "bg-teal-soft",
  "bg-terracotta/15",
  "bg-cream-200",
];

function backdropFor(seed: string) {
  let n = 0;
  for (let i = 0; i < seed.length; i++) n = (n + seed.charCodeAt(i)) % 1024;
  return BACKDROPS[n % BACKDROPS.length];
}

export function PetCard({
  pet,
  className,
}: {
  pet: PetCardData;
  className?: string;
}) {
  const breed =
    [pet.breedPrimary, pet.breedSecondary].filter(Boolean).join(" · ") ||
    "Mixed breed";
  const backdrop = backdropFor(pet.slug);

  return (
    <Link
      href={`/adopt/${pet.slug}`}
      // Hovering anywhere on the card drives the video preview — see HoverVideo.
      data-hover-root
      className={cn(
        "group flex h-full flex-col overflow-hidden rounded-[1.5rem] bg-cream-50 sm:rounded-[1.75rem]",
        "border border-ink/5 transition-[transform,box-shadow,border-color]",
        "active:scale-[0.99] hover:-translate-y-1 hover:border-ink/10 hover:shadow-[0_30px_60px_-30px_rgba(17,17,15,0.2)]",
        className,
      )}
    >
      <div
        className={cn(
          // Edge to edge: the card's overflow-hidden supplies the rounded top corners.
          "relative aspect-[4/5] overflow-hidden",
          backdrop,
        )}
      >
        {pet.primaryPhoto ? (
          <Image
            src={pet.primaryPhoto.url}
            alt={pet.primaryPhoto.altText ?? pet.name}
            fill
            quality={90}
            sizes="(max-width: 768px) 100vw, (max-width: 1280px) 33vw, 25vw"
            className="object-cover transition-transform duration-700 ease-out group-hover:scale-[1.04]"
          />
        ) : (
          <div className="grid h-full place-items-center text-ink-muted">
            no photo yet
          </div>
        )}

        {pet.videoUrl ? <HoverVideo src={pet.videoUrl} /> : null}

        <div className="absolute left-3 top-3 z-20 flex flex-wrap gap-1.5">
          {pet.status && statusBadge[pet.status] ? (
            <Badge
              variant="default"
              className={statusBadge[pet.status].className}
            >
              {statusBadge[pet.status].label}
            </Badge>
          ) : null}
          {pet.isHouseTrained ? (
            <Badge variant="default" className="bg-cream-50 text-ink">
              House-trained
            </Badge>
          ) : null}
        </div>

        {/* Tells the user there is more to see before they commit to a click. */}
        <div className="pointer-events-none absolute bottom-3 left-3 z-20 flex items-center gap-1.5 rounded-full bg-ink/70 px-2.5 py-1 text-[11px] font-medium text-cream-50 opacity-0 backdrop-blur-sm transition-opacity duration-300 group-hover:opacity-100">
          {pet.videoUrl ? (
            <>
              <Play className="h-3 w-3 fill-current" />
              <span>Video</span>
            </>
          ) : null}
          {pet.videoUrl && pet.photoCount ? <span aria-hidden>·</span> : null}
          {pet.photoCount ? (
            <span>
              {pet.photoCount} {pet.photoCount === 1 ? "photo" : "photos"}
            </span>
          ) : null}
        </div>

        <SavePetButton
          petId={pet.id}
          petSlug={pet.slug}
          petName={pet.name}
          initialSaved={pet.isSaved ?? false}
          className="absolute right-3 top-3 z-20"
        />
      </div>

      <div className="flex flex-1 flex-col gap-2.5 px-3 pb-3 pt-3 sm:gap-3 sm:px-4 sm:pb-4 sm:pt-4">
        <div className="flex items-start justify-between gap-2">
          <div className="min-w-0">
            <h3 className="truncate font-display text-lg leading-tight tracking-tight sm:text-xl md:text-2xl">
              {pet.name}
            </h3>
            <p className="mt-0.5 truncate text-xs text-ink-muted">{breed}</p>
          </div>
        </div>

        <div className="flex flex-wrap gap-1.5 text-[11px] text-ink-muted">
          <span className="rounded-full bg-cream-100 px-2 py-0.5">
            {formatPetAge(pet.ageMonths)}
          </span>
          <span className="rounded-full bg-cream-100 px-2 py-0.5">
            {sizeLabel[pet.size] ?? pet.size}
          </span>
          {pet.shelterCity ? (
            <span className="rounded-full bg-cream-100 px-2 py-0.5">
              {pet.shelterCity}
              {pet.shelterState ? `, ${pet.shelterState}` : ""}
            </span>
          ) : null}
        </div>

        <span className="mt-auto hidden items-center gap-1 text-sm font-medium text-ink underline-offset-4 group-hover:underline sm:inline-flex">
          Meet {pet.name} <ArrowRight className="h-3.5 w-3.5" />
        </span>
      </div>
    </Link>
  );
}
