import type { Pet, PetMedia } from "@prisma/client";
import type { PetCardData } from "@/components/marketing/pet-card";
import { petPhotoAlt } from "@/lib/photo-alt";

/** Maps a pet row (with its media) to what <PetCard> renders. */
export function toPetCardData(
  pet: Pet & { media: PetMedia[] },
  savedIds?: Set<string>,
): PetCardData {
  const photos = pet.media.filter((m) => m.type === "PHOTO");
  const primary = photos.find((m) => m.isPrimary) ?? photos[0];
  return {
    id: pet.id,
    slug: pet.slug,
    name: pet.name,
    breedPrimary: pet.breedPrimary,
    breedSecondary: pet.breedSecondary,
    color: pet.color,
    ageMonths: pet.ageMonths,
    size: pet.size,
    isHouseTrained: pet.isHouseTrained,
    shelterCity: pet.shelterCity,
    shelterState: pet.shelterState,
    status: pet.status,
    primaryPhoto: primary ? { url: primary.url, altText: petPhotoAlt(pet) } : null,
    videoUrl: pet.media.find((m) => m.type === "VIDEO")?.url ?? null,
    photoCount: photos.length,
    isSaved: savedIds?.has(pet.id) ?? false,
  };
}
