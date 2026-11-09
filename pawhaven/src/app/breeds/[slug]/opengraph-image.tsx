import { ImageResponse } from "next/og";
import { db } from "@/lib/db";
import { OgTemplate, OG_SIZE, ogPhoto } from "@/components/seo/og-template";
import { programBySlug } from "@/lib/breed-programs";
import { refreshBreedPrograms } from "@/lib/breed-programs-store";
import { KENNEL, isKennelPlaceholder } from "@/lib/kennel";

export const alt = "Breed program";
export const size = OG_SIZE;
export const contentType = "image/png";

interface Props {
  params: { slug: string };
}

/**
 * Social and AI-preview card for a breed hub.
 *
 * These pages are the ones most likely to be shared into a group chat or cited
 * by an answer engine, so the card leads with the licence and the health
 * testing rather than a slogan — the two facts that separate this listing from
 * a scam one.
 */
export default async function BreedOgImage({ params }: Props) {
  await refreshBreedPrograms();
  const program = programBySlug(params.slug);

  const [available, photo] = await Promise.all([
    program
      ? db.pet.count({
          where: { breedPrimary: program.breed, status: "AVAILABLE" },
        })
      : Promise.resolve(0),
    program
      ? db.petMedia.findFirst({
          where: {
            type: "PHOTO",
            isPrimary: true,
            pet: { breedPrimary: program.breed, status: "AVAILABLE" },
          },
          select: { url: true },
        })
      : Promise.resolve(null),
  ]);

  const region = KENNEL.postal.addressRegion;

  return new ImageResponse(
    (
      <OgTemplate
        eyebrow={`${isKennelPlaceholder("usdaLicence") ? "Home bred" : "USDA licensed"} · ${KENNEL.postal.addressLocality}, ${region}`}
        title={`${program?.breed ?? "Our"} puppies, health tested.`}
        badge={
          available > 0 ? `${available} available now` : "Join the waitlist"
        }
        metaLine={
          program
            ? `Both parents: ${program.parentHealthTests.slice(0, 3).join(" · ")}`
            : "French Bulldog · Cavapoo · Poodle"
        }
        imageUrl={await ogPhoto(photo?.url)}
      />
    ),
    size,
  );
}
