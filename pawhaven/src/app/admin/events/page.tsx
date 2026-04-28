import Link from "next/link";
import Image from "next/image";
import { ArrowRight, Plus } from "lucide-react";
import { db } from "@/lib/db";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { formatEventDate, formatEventTime } from "@/lib/utils";

export const metadata = { title: "Events" };
export const dynamic = "force-dynamic";

const TYPE_LABEL: Record<string, string> = {
  ADOPTION_FAIR: "Adoption fair",
  MEET_AND_GREET: "Meet & greet",
  FUNDRAISER: "Fundraiser",
  VACCINATION_DRIVE: "Vaccination drive",
  COMMUNITY: "Community",
};

export default async function AdminEventsPage() {
  const now = new Date();
  const [upcoming, past] = await Promise.all([
    db.event.findMany({
      where: { startTime: { gte: now } },
      orderBy: { startTime: "asc" },
      include: { _count: { select: { rsvps: true } } },
    }),
    db.event.findMany({
      where: { startTime: { lt: now } },
      orderBy: { startTime: "desc" },
      include: { _count: { select: { rsvps: true } } },
      take: 30,
    }),
  ]);

  return (
    <div className="container py-10 md:py-14">
      <header className="flex flex-wrap items-end justify-between gap-6">
        <div>
          <span className="text-xs uppercase tracking-[0.18em] text-ink-muted">
            Admin
          </span>
          <h1 className="mt-2 font-display text-4xl tracking-tight md:text-5xl">
            Events
          </h1>
          <p className="mt-2 text-sm text-ink-muted">
            {upcoming.length} upcoming · {past.length} past
          </p>
        </div>
        <Link href="/admin/events/new">
          <Button>
            <Plus className="h-4 w-4" /> New event
          </Button>
        </Link>
      </header>

      <Group title="Upcoming" events={upcoming} highlight />
      <Group title="Past" events={past} />
    </div>
  );
}

function Group({
  title,
  events,
  highlight,
}: {
  title: string;
  events: {
    id: string;
    slug: string;
    title: string;
    type: string;
    location: string | null;
    startTime: Date;
    isPublished: boolean;
    coverImage: string | null;
    _count: { rsvps: number };
  }[];
  highlight?: boolean;
}) {
  return (
    <section className="mt-12">
      <h2 className="font-display text-2xl tracking-tight">{title}</h2>
      {events.length === 0 ? (
        <p className="mt-4 rounded-3xl border border-dashed border-ink/15 bg-cream-50 p-8 text-center text-sm text-ink-muted">
          Nothing here yet.
        </p>
      ) : (
        <ul className="mt-6 grid gap-3">
          {events.map((event) => (
            <li key={event.id}>
              <Link
                href={`/admin/events/${event.id}/edit`}
                className="group flex items-center gap-4 rounded-3xl border border-ink/10 bg-cream-50 p-3 transition hover:-translate-y-0.5 hover:border-ink/30"
              >
                <div className="relative h-20 w-28 flex-shrink-0 overflow-hidden rounded-2xl bg-cream-200">
                  {event.coverImage ? (
                    <Image
                      src={event.coverImage}
                      alt={event.title}
                      fill
                      sizes="112px"
                      className="object-cover"
                    />
                  ) : null}
                </div>
                <div className="flex-1">
                  <div className="flex items-center gap-2">
                    <h3 className="font-display text-lg tracking-tight">
                      {event.title}
                    </h3>
                    <Badge
                      variant={event.isPublished ? "sage" : "muted"}
                    >
                      {event.isPublished ? "Live" : "Draft"}
                    </Badge>
                  </div>
                  <p className="text-xs text-ink-muted">
                    {TYPE_LABEL[event.type] ?? event.type} ·{" "}
                    {formatEventDate(event.startTime)} ·{" "}
                    {formatEventTime(event.startTime)}
                    {event.location ? ` · ${event.location}` : ""}
                  </p>
                  <p className="mt-1 text-xs text-ink-muted">
                    {event._count.rsvps} RSVP
                    {event._count.rsvps === 1 ? "" : "s"}
                  </p>
                </div>
                <ArrowRight className="h-4 w-4 text-ink-muted transition group-hover:translate-x-0.5 group-hover:text-ink" />
              </Link>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
