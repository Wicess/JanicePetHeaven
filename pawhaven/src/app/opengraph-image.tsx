import { ImageResponse } from "next/og";
import { db } from "@/lib/db";
import { OgTemplate, OG_SIZE, ogPhoto } from "@/components/seo/og-template";

export const alt =
  "Little pieces of heaven — French Bulldog, Cavapoo, Poodle & Dachshund puppies for sale, delivered to all 50 states";
export const size = OG_SIZE;
export const contentType = "image/png";
// Re-rendered hourly so the photo is always a puppy that is actually for sale.
export const revalidate = 3600;

/**
 * Site-wide share card (homepage and any page without its own).
 *
 * The photo is one of our own puppies from the catalogue rather than stock:
 * a share card is often the first image of the business someone sees, and a
 * stock dog is exactly what a scam listing uses.
 */
export default async function OpengraphImage() {
  const photo = await db.petMedia
    .findFirst({
      where: { type: "PHOTO", isPrimary: true, pet: { status: "AVAILABLE" } },
      orderBy: { pet: { createdAt: "desc" } },
      select: { url: true },
    })
    .catch(() => null);

  return new ImageResponse(
    (
      <OgTemplate
        eyebrow="French Bulldog · Cavapoo · Poodle · Dachshund"
        title="Little pieces of heaven."
        badge="Puppies for sale"
        metaLine="Health-tested parents · Delivered to all 50 states, never cargo"
        imageUrl={await ogPhoto(photo?.url)}
      />
    ),
    size,
  );
}
