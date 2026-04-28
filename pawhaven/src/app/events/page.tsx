import Link from "next/link";
import Image from "next/image";
import type { Metadata } from "next";
import { Calendar, MapPin } from "lucide-react";
import { db } from "@/lib/db";
import { PageHero } from "@/components/marketing/page-hero";
import { Badge } from "@/components/ui/badge";
import { formatEventDate, formatEventTime } from "@/lib/utils";

export const metadata: Metadata = {
  title: "Events",
  description:
    "Adoption fairs, meet-and-greets, and fundraisers in your community.",
};

export const dynamic = "force-dynamic";

const TYPE_LABEL: Record<string, string> = {
  ADOPTION_FAIR: "Adoption fair",
  MEET_AND_GREET: "Meet & greet",
  FUNDRAISER: "Fundraiser",
  VACCINATION_DRIVE: "Vaccination drive",
  COMMUNITY: "Community",
};

export default async function EventsPage() {
  const now = new Date();
  const [upcoming, past] = await Promise.all([
    db.event.findMany({
      where: { isPublished: true, startTime: { gte: now } },
      orderBy: { startTime: "asc" },
    }),
    db.event.findMany({
      where: { isPublished: true, startTime: { lt: now } },
      orderBy: { startTime: "desc" },
      take: 6,
    }),
  ]);

  return (
    <main className="grain flex-1">
      <PageHero
        eyebrow="Events"
        title="Come meet a few dogs"
        accent="in person."
        description="Adoption fairs, fundraisers, and the occasional puppy yoga class. Bring a friend."
      />

      <section className="container py-14 md:py-20">
        {upcoming.length === 0 ? (
          <div className="rounded-3xl border border-dashed border-ink/15 bg-cream-50 p-10 text-center text-sm text-ink-muted">
            No upcoming events on the calendar — check back soon, or sign up
            for the newsletter for first dibs.
          </div>
        ) : (
          <ul className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
            {upcoming.map((event) => (
              <li key={event.id}>
                <EventCard
                  event={event}
                  type={TYPE_LABEL[event.type] ?? event.type}
                />
              </li>
            ))}
          </ul>
        )}

        {past.length > 0 ? (
          <section className="mt-20">
            <h2 className="font-display text-3xl tracking-tight md:text-4xl">
              Past events
            </h2>
            <ul className="mt-8 grid gap-4 md:grid-cols-2 lg:grid-cols-3">
              {past.map((event) => (
                <li
                  key={event.id}
                  className="rounded-2xl border border-ink/10 bg-cream-50 p-5"
                >
                  <p className="text-xs uppercase tracking-[0.16em] text-ink-muted">
                    {TYPE_LABEL[event.type] ?? event.type} ·{" "}
                    {formatEventDate(event.startTime)}
                  </p>
                  <p className="mt-2 font-display text-lg tracking-tight">
                    {event.title}
                  </p>
                </li>
              ))}
            </ul>
          </section>
        ) : null}
      </section>
    </main>
  );
}

function EventCard({
  event,
  type,
}: {
  event: {
    slug: string;
    title: string;
    description: string | null;
    startTime: Date;
    location: string | null;
    coverImage: string | null;
    capacity: number | null;
  };
  type: string;
}) {
  return (
    <Link
      href={`/events/${event.slug}`}
      className="group flex h-full flex-col overflow-hidden rounded-3xl border border-ink/10 bg-cream-50 transition hover:-translate-y-0.5 hover:border-ink/30"
    >
      <div className="relative aspect-[16/10] overflow-hidden bg-cream-200">
        {event.coverImage ? (
          <Image
            src={event.coverImage}
            alt={event.title}
            fill
            sizes="(max-width: 768px) 100vw, 33vw"
            className="object-cover transition-transform duration-700 ease-out group-hover:scale-105"
          />
        ) : null}
        <Badge variant="default" className="absolute left-4 top-4 backdrop-blur">
          {type}
        </Badge>
      </div>
      <div className="flex flex-1 flex-col gap-4 p-6">
        <h3 className="font-display text-2xl leading-tight tracking-tight">
          {event.title}
        </h3>
        {event.description ? (
          <p className="line-clamp-3 text-sm text-ink-muted">
            {event.description}
          </p>
        ) : null}
        <div className="mt-auto grid gap-2 text-xs text-ink-muted">
          <span className="inline-flex items-center gap-2">
            <Calendar className="h-3.5 w-3.5" />
            {formatEventDate(event.startTime)} ·{" "}
            {formatEventTime(event.startTime)}
          </span>
          {event.location ? (
            <span className="inline-flex items-center gap-2">
              <MapPin className="h-3.5 w-3.5" />
              {event.location}
            </span>
          ) : null}
          {event.capacity ? (
            <span className="text-ink-muted">
              Capacity {event.capacity}
            </span>
          ) : null}
        </div>
      </div>
    </Link>
  );
}
