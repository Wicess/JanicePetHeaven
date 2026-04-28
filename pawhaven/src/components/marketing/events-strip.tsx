import Link from "next/link";
import Image from "next/image";
import { ArrowRight, Calendar, MapPin } from "lucide-react";
import { formatEventDate, formatEventTime } from "@/lib/utils";

export interface EventTeaser {
  slug: string;
  title: string;
  description: string | null;
  startTime: Date;
  location: string | null;
  type: string;
  coverImage: string | null;
}

const typeLabel: Record<string, string> = {
  ADOPTION_FAIR: "Adoption fair",
  MEET_AND_GREET: "Meet & greet",
  FUNDRAISER: "Fundraiser",
  VACCINATION_DRIVE: "Vaccination drive",
  COMMUNITY: "Community",
};

export function EventsStrip({ events }: { events: EventTeaser[] }) {
  if (!events.length) return null;
  return (
    <section className="border-t border-ink/10">
      <div className="container py-20 md:py-28">
        <div className="flex flex-col gap-6 md:flex-row md:items-end md:justify-between">
          <div>
            <span className="text-xs uppercase tracking-[0.18em] text-ink-muted">
              Upcoming events
            </span>
            <h2 className="mt-3 max-w-2xl font-display text-4xl leading-[0.95] tracking-tight md:text-6xl">
              Come meet a few dogs in person.
            </h2>
          </div>
          <Link
            href="/events"
            className="inline-flex items-center gap-1 text-sm font-medium text-ink underline-offset-4 hover:underline"
          >
            All events <ArrowRight className="h-4 w-4" />
          </Link>
        </div>

        <ul className="mt-12 grid gap-6 md:grid-cols-3">
          {events.slice(0, 3).map((event) => (
            <li key={event.slug}>
              <Link
                href={`/events/${event.slug}`}
                className="group flex h-full flex-col overflow-hidden rounded-3xl border border-ink/10 bg-cream-50 transition hover:-translate-y-0.5 hover:border-ink/25"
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
                  <div className="absolute left-4 top-4 inline-flex items-center gap-2 rounded-full bg-cream-50/85 px-3 py-1 text-xs uppercase tracking-[0.16em] text-ink backdrop-blur">
                    {typeLabel[event.type] ?? event.type}
                  </div>
                </div>
                <div className="flex flex-1 flex-col gap-4 p-6">
                  <h3 className="font-display text-2xl leading-tight tracking-tight">
                    {event.title}
                  </h3>
                  {event.description ? (
                    <p className="line-clamp-2 text-sm text-ink-muted">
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
                  </div>
                </div>
              </Link>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
