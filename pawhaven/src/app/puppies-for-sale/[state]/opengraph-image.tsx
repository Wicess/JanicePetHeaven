import { ImageResponse } from "next/og";
import { OgTemplate, OG_SIZE } from "@/components/seo/og-template";
import { deliveryMethodFor, stateBySlug } from "@/lib/locations";
import { getBreedStats } from "@/lib/breed-stats";

export const alt = "Puppies for sale delivered to your state";
export const size = OG_SIZE;
export const contentType = "image/png";

/**
 * Share card for a state page. These pages set their own openGraph block,
 * which dropped the site-wide image entirely — every share showed no picture.
 */
export default async function StateOgImage({
  params,
}: {
  params: Promise<{ state: string }>;
}) {
  const { state: slug } = await params;
  const state = stateBySlug(slug);
  const stats = await getBreedStats();
  const available = [...stats.values()].reduce((n, s) => n + s.count, 0);
  const method =
    state && deliveryMethodFor(state) === "ground"
      ? "Driven to your door"
      : "Flown in-cabin with a flight nanny";

  return new ImageResponse(
    (
      <OgTemplate
        eyebrow={`Delivered to ${state?.name ?? "all 50 states"} · never cargo`}
        title={`Puppies for sale in ${state?.name ?? "your state"}.`}
        badge={available > 0 ? `${available} available now` : "Join the waitlist"}
        metaLine={`French Bulldog · Cavapoo · Poodle · Dachshund — ${method}`}
      />
    ),
    size,
  );
}
