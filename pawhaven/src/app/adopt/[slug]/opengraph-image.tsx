import { ImageResponse } from "next/og";
import { db } from "@/lib/db";
import { OgTemplate, OG_SIZE } from "@/components/seo/og-template";
import { formatPetAge } from "@/lib/utils";

export const alt = "Pet adoption profile";
export const size = OG_SIZE;
export const contentType = "image/png";

interface Props {
  params: { slug: string };
}

export default async function PetOgImage({ params }: Props) {
  const pet = await db.pet.findUnique({
    where: { slug: params.slug },
    include: {
      media: { where: { isPrimary: true }, take: 1 },
    },
  });

  const imageUrl = pet?.media[0]?.url ?? null;
  const breed =
    [pet?.breedPrimary, pet?.breedSecondary].filter(Boolean).join(" · ") ||
    "Mixed breed";

  const meta = pet
    ? [
        formatPetAge(pet.ageMonths),
        breed,
        pet.shelterCity ? `${pet.shelterCity}, ${pet.shelterState}` : null,
      ]
        .filter(Boolean)
        .join(" · ")
    : "Looking for a home";

  return new ImageResponse(
    (
      <OgTemplate
        eyebrow="Available for adoption · United States"
        title={`Meet ${pet?.name ?? "this dog"}.`}
        badge="Apply to adopt"
        metaLine={meta}
        imageUrl={imageUrl}
      />
    ),
    size,
  );
}
