import { ImageResponse } from "next/og";
import { OgTemplate, OG_SIZE } from "@/components/seo/og-template";
import { guideBySlug } from "@/lib/guides";

export const alt = "Puppy buyer's guide";
export const size = OG_SIZE;
export const contentType = "image/png";

/** Share card for a buyer guide: the question it answers, as the headline. */
export default async function GuideOgImage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const guide = guideBySlug(slug);
  return new ImageResponse(
    (
      <OgTemplate
        eyebrow="Buyer's guide"
        title={guide?.question ?? "Buying a puppy, answered."}
        badge="Straight answers"
        metaLine="French Bulldog · Cavapoo · Poodle · Dachshund"
      />
    ),
    size,
  );
}
