import Link from "next/link";
import Image from "next/image";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Calendar, ChevronLeft, MapPin, Users } from "lucide-react";
import { db } from "@/lib/db";
import { getSession } from "@/lib/auth";
import { RsvpForm } from "@/app/events/[slug]/rsvp-form";
import { Badge } from "@/components/ui/badge";
import { formatEventDate, formatEventTime } from "@/lib/utils";

export const dynamic = "force-dynamic";

interface PageProps {
  params: Promise<{ slug: string }>;
}

const TYPE_LABEL: Record<string, string> = {
  ADOPTION_FAIR: "Adoption fair",
  MEET_AND_GREET: "Meet & greet",
  FUNDRAISER: "Fundraiser",
  VACCINATION_DRIVE: "Vaccination drive",
  COMMUNITY: "Community",
};

export async function generateMetadata({
  params,
}: PageProps): Promise<Metadata> {
  const { slug } = await params;
  const event = await db.event.findUnique({
    where: { slug },
    select: { title: true, description: true, isPublished: true },
  });
  if (!event || !event.isPublished) return { title: "Event not found" };
  return {
    title: event.title,
    description: event.description ?? undefined,
    alternates: { canonical: `/events/${slug}` },
    openGraph: {
      title: event.title,
      description: event.description ?? undefined,
      url: `/events/${slug}`,
      type: "website",
    },
  };
}

export default async function EventPage({ params }: PageProps) {
  const { slug } = await params;
  const event = await db.event.findUnique({
    where: { slug },
    include: { _count: { select: { rsvps: true } } },
  });
  if (!event || !event.isPublished) notFound();

  const session = await getSession();

  const isPast = event.startTime < new Date();

  return (
    <main className="grain flex-1">
      <nav aria-label="Breadcrumb" className="container pt-8">
        <Link
          href="/events"
          className="inline-flex items-center gap-1 text-sm text-ink-muted transition hover:text-ink"
        >
          <ChevronLeft className="h-4 w-4" />
          All events
        </Link>
      </nav>

      <header className="container py-10 md:py-14">
        <div className="grid gap-12 lg:grid-cols-[1.2fr_1fr] lg:gap-16">
          <div>
            <Badge variant="default" className="inline-flex">
              {TYPE_LABEL[event.type] ?? event.type}
            </Badge>
            <h1 className="mt-5 font-display text-5xl leading-[1] tracking-tight md:text-7xl">
              {event.title}
            </h1>
            {event.description ? (
              <p className="mt-6 text-xl leading-relaxed text-ink-muted">
                {event.description}
              </p>
            ) : null}

            <ul className="mt-8 grid gap-3 text-sm text-ink-muted">
              <li className="flex items-center gap-3">
                <Calendar className="h-4 w-4" />
                {formatEventDate(event.startTime)} ·{" "}
                {formatEventTime(event.startTime)} —{" "}
                {formatEventTime(event.endTime)}
              </li>
              {event.location ? (
                <li className="flex items-center gap-3">
                  <MapPin className="h-4 w-4" />
                  {event.location}
                </li>
              ) : null}
              <li className="flex items-center gap-3">
                <Users className="h-4 w-4" />
                {event._count.rsvps} on the list
                {event.capacity ? ` · capacity ${event.capacity}` : ""}
              </li>
            </ul>
          </div>

          {event.coverImage ? (
            <div className="relative aspect-[4/5] overflow-hidden rounded-[2.5rem] bg-cream-200 shadow-[0_30px_60px_-30px_rgba(17,17,15,0.25)]">
              <Image
                src={event.coverImage}
                alt={event.title}
                fill
                priority
                sizes="(max-width: 1024px) 100vw, 45vw"
                className="object-cover"
              />
            </div>
          ) : null}
        </div>
      </header>

      <section className="container pb-20">
        <div className="mx-auto max-w-2xl rounded-[2rem] border border-ink/10 bg-cream-50 p-8 md:p-10">
          {isPast ? (
            <div>
              <h2 className="font-display text-2xl tracking-tight">
                This event has already happened.
              </h2>
              <p className="mt-2 text-ink-muted">
                Catch the next one — sign up for the newsletter or check the
                events page.
              </p>
              <Link
                href="/events"
                className="mt-5 inline-flex text-sm font-medium underline-offset-4 hover:underline"
              >
                See upcoming events →
              </Link>
            </div>
          ) : (
            <>
              <h2 className="font-display text-2xl tracking-tight">
                Save your spot.
              </h2>
              <p className="mt-2 text-sm text-ink-muted">
                RSVPs help us plan the right number of treats and parking
                cones. We&apos;ll send a reminder the day before.
              </p>
              <div className="mt-6">
                <RsvpForm
                  eventSlug={event.slug}
                  defaults={
                    session
                      ? {
                          email: session.email,
                          name: session.name ?? undefined,
                        }
                      : undefined
                  }
                />
              </div>
            </>
          )}
        </div>
      </section>
    </main>
  );
}
