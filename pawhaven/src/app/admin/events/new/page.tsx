import Link from "next/link";
import { ChevronLeft } from "lucide-react";
import { EventForm } from "@/components/admin/event-form";

export const metadata = { title: "New event" };

export default function NewEventPage() {
  return (
    <div className="container py-10 md:py-14">
      <Link
        href="/admin/events"
        className="inline-flex items-center gap-1 text-sm text-ink-muted transition hover:text-ink"
      >
        <ChevronLeft className="h-4 w-4" />
        Back to events
      </Link>
      <header className="mt-6">
        <span className="text-xs uppercase tracking-[0.18em] text-ink-muted">
          Admin · Events
        </span>
        <h1 className="mt-2 font-display text-4xl tracking-tight md:text-5xl">
          New event
        </h1>
      </header>
      <div className="mt-10">
        <EventForm />
      </div>
    </div>
  );
}
