import Link from "next/link";
import { notFound } from "next/navigation";
import { ChevronLeft, ExternalLink, Users } from "lucide-react";
import { db } from "@/lib/db";
import { EventForm } from "@/components/admin/event-form";
import type { EventValues } from "@/lib/event-schema";

export const metadata = { title: "Edit event" };
export const dynamic = "force-dynamic";

interface PageProps {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ created?: string }>;
}

function toLocalInput(d: Date) {
  // datetime-local needs YYYY-MM-DDTHH:mm
  const pad = (n: number) => String(n).padStart(2, "0");
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(d.getHours())}:${pad(d.getMinutes())}`;
}

export default async function EditEventPage({
  params,
  searchParams,
}: PageProps) {
  const { id } = await params;
  const sp = await searchParams;
  const event = await db.event.findUnique({
    where: { id },
    include: { _count: { select: { rsvps: true } } },
  });
  if (!event) notFound();

  const initial: Partial<EventValues> & { id: string } = {
    id: event.id,
    slug: event.slug,
    title: event.title,
    description: event.description ?? "",
    startTime: toLocalInput(event.startTime),
    endTime: toLocalInput(event.endTime),
    location: event.location ?? "",
    capacity: event.capacity ?? "",
    type: event.type,
    coverImage: event.coverImage ?? "",
    isPublished: event.isPublished,
  };

  return (
    <div className="container py-10 md:py-14">
      <Link
        href="/admin/events"
        className="inline-flex items-center gap-1 text-sm text-ink-muted transition hover:text-ink"
      >
        <ChevronLeft className="h-4 w-4" />
        Back to events
      </Link>

      {sp.created ? (
        <p className="mt-6 rounded-2xl border border-sage-dark/30 bg-sage/15 px-4 py-3 text-sm text-sage-dark">
          Event created. Toggle &ldquo;Published&rdquo; when you&apos;re ready
          to list it publicly.
        </p>
      ) : null}

      <header className="mt-6 flex flex-wrap items-end justify-between gap-6">
        <div>
          <span className="text-xs uppercase tracking-[0.18em] text-ink-muted">
            Editing
          </span>
          <h1 className="mt-2 font-display text-4xl tracking-tight md:text-5xl">
            {event.title}
          </h1>
          <p className="mt-2 inline-flex items-center gap-2 text-sm text-ink-muted">
            <Users className="h-4 w-4" />
            {event._count.rsvps} RSVP
            {event._count.rsvps === 1 ? "" : "s"}
          </p>
        </div>
        {event.isPublished ? (
          <Link
            href={`/events/${event.slug}`}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1 text-sm text-ink-muted transition hover:text-ink"
          >
            View public page <ExternalLink className="h-3.5 w-3.5" />
          </Link>
        ) : null}
      </header>

      <div className="mt-10">
        <EventForm event={initial} />
      </div>
    </div>
  );
}
