import { ImageResponse } from "next/og";
import { db } from "@/lib/db";
import { OgTemplate, OG_SIZE, ogPhoto } from "@/components/seo/og-template";
import { formatPetAge } from "@/lib/utils";

export const alt = "Puppy for sale — health-tested parents, delivered to all 50 states";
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

  const imageUrl = await ogPhoto(pet?.media[0]?.url);
  const breed =
    [pet?.breedPrimary, pet?.breedSecondary].filter(Boolean).join(" · ") ||
    "Mixed breed";

  const meta = pet
    ? [
        formatPetAge(pet.ageMonths),
        breed,
        "Delivered to all 50 states",
      ]
        .filter(Boolean)
        .join(" · ")
    : "Health-tested parents";

  return new ImageResponse(
    (
      <OgTemplate
        eyebrow={`${pet?.breedPrimary ?? "Puppy"} puppy for sale`}
        title={`Meet ${pet?.name ?? "this puppy"}.`}
        badge={pet?.status === "ADOPTED" ? "Homed" : "Available now"}
        metaLine={meta}
        imageUrl={imageUrl}
      />
    ),
    size,
  );
}
