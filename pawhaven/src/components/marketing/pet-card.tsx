import Link from "next/link";
import Image from "next/image";
import { ArrowRight, Play } from "lucide-react";
import { HoverVideo } from "@/components/marketing/hover-video";
import { SavePetButton } from "@/components/marketing/save-pet-button";
import { cn, formatPetAge } from "@/lib/utils";
import { petPath } from "@/lib/pet-path";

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
  /** The listing colour field: it is part of the puppy's address (petPath). */
  color: string | null;
  primaryPhoto?: { url: string; altText: string | null } | null;
  /** Plays on hover over the card image. Falls back to the still if absent. */
  videoUrl?: string | null;
  photoCount?: number;
  status?: string;
  isSaved?: boolean;
}

/* One quiet pill for every status; the dot carries the meaning, so the
   label stays legible ink-on-cream over any photo. */
const statusBadge: Record<string, { label: string; dot: string }> = {
  AVAILABLE: { label: "Available", dot: "bg-teal" },
  PENDING: { label: "Reserved", dot: "bg-terracotta" },
  ADOPTED: { label: "Homed", dot: "bg-ink/50" },
};

const pill =
  "inline-flex h-6 items-center gap-1.5 rounded-full bg-cream-50 px-2.5 text-[11px] font-semibold tracking-[0.01em] text-ink shadow-[0_1px_2px_rgba(17,17,15,0.12)]";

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
  priority = false,
  sizes = "(max-width: 768px) 100vw, (max-width: 1280px) 33vw, 25vw",
}: {
  pet: PetCardData;
  className?: string;
  /** First cards above the fold: fetched at once instead of lazily. */
  priority?: boolean;
  sizes?: string;
}) {
  const breed =
    [pet.breedPrimary, pet.breedSecondary].filter(Boolean).join(" · ") ||
    "Mixed breed";
  const backdrop = backdropFor(pet.slug);

  return (
    <Link
      href={petPath(pet)}
      // Hovering anywhere on the card drives the video preview — see HoverVideo.
      data-hover-root
      className={cn(
        "group flex h-full flex-col overflow-hidden rounded-2xl bg-cream-50",
        "ring-1 ring-ink/[0.06] transition-[transform,box-shadow] duration-300 ease-out",
        "hover:-translate-y-0.5 hover:shadow-[0_6px_14px_-6px_rgba(17,17,15,0.18)] active:translate-y-0",
        "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ink",
        "motion-reduce:transition-none motion-reduce:hover:translate-y-0",
        className,
      )}
    >
      <div
        className={cn(
          // Edge to edge: the card's overflow-hidden supplies the rounded top corners.
          "relative aspect-square overflow-hidden sm:aspect-[4/5]",
          backdrop,
        )}
      >
        {pet.primaryPhoto ? (
          <Image
            src={pet.primaryPhoto.url}
            alt={pet.primaryPhoto.altText ?? pet.name}
            fill
            quality={90}
            priority={priority}
            sizes={sizes}
            className="object-cover transition-transform duration-700 ease-out group-hover:scale-[1.03] motion-reduce:transition-none motion-reduce:group-hover:scale-100"
          />
        ) : (
          <div className="grid h-full place-items-center text-ink-muted">
            no photo yet
          </div>
        )}

        {pet.videoUrl ? <HoverVideo src={pet.videoUrl} /> : null}

        <div className="absolute left-3 top-3 z-20 flex flex-wrap gap-1.5">
          {pet.status && statusBadge[pet.status] ? (
            <span className={pill}>
              <span
                aria-hidden
                className={cn("h-1.5 w-1.5 rounded-full", statusBadge[pet.status].dot)}
              />
              {statusBadge[pet.status].label}
            </span>
          ) : null}
          {pet.isHouseTrained ? <span className={pill}>House-trained</span> : null}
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

      <div className="flex flex-1 flex-col gap-2 px-3 pb-3 pt-2.5 sm:gap-3 sm:px-4 sm:pb-4 sm:pt-4">
        <div className="flex items-start justify-between gap-2">
          <div className="min-w-0">
            <h3 className="truncate font-display text-base leading-tight tracking-tight sm:text-xl md:text-2xl">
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
            // Third chip wraps to its own row on a phone card; keep it for wider cards.
            <span className="hidden rounded-full bg-cream-100 px-2 py-0.5 sm:inline">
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
