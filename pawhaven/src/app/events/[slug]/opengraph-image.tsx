import { ImageResponse } from "next/og";
import { db } from "@/lib/db";
import { OgTemplate, OG_SIZE } from "@/components/seo/og-template";
import { formatEventDate, formatEventTime } from "@/lib/utils";

export const alt = "AdoptSphere event";
export const size = OG_SIZE;
export const contentType = "image/png";

const TYPE_LABEL: Record<string, string> = {
  ADOPTION_FAIR: "Adoption fair",
  MEET_AND_GREET: "Meet & greet",
  FUNDRAISER: "Fundraiser",
  VACCINATION_DRIVE: "Vaccination drive",
  COMMUNITY: "Community",
};

interface Props {
  params: { slug: string };
}

export default async function EventOgImage({ params }: Props) {
  const event = await db.event.findUnique({
    where: { slug: params.slug },
  });

  return new ImageResponse(
    (
      <OgTemplate
        eyebrow={
          event
            ? `${TYPE_LABEL[event.type] ?? "Event"} · United States`
            : "AdoptSphere event"
        }
        title={event?.title ?? "AdoptSphere event"}
        badge={event?.location ?? undefined}
        metaLine={
          event
            ? `${formatEventDate(event.startTime)} · ${formatEventTime(
                event.startTime,
              )}`
            : undefined
        }
        imageUrl={event?.coverImage ?? null}
      />
    ),
    size,
  );
}
