import type { Metadata } from "next";
import { PawMark } from "@/components/brand/paw-mark";

export const metadata: Metadata = {
  title: "You're offline",
  robots: { index: false, follow: false },
};

/* Served by the service worker when a page can't load. Static, no data. */
export default function OfflinePage() {
  return (
    <main className="grain flex flex-1 items-center">
      <div className="container flex flex-col items-center py-24 text-center">
        <PawMark size={96} unoptimized />
        <h1 className="mt-8 font-display text-4xl tracking-tight md:text-5xl">You&apos;re offline.</h1>
        <p className="mt-4 max-w-md text-base text-ink-muted md:text-lg">
          Janice Pet Heaven needs a connection to show the latest puppies. Check your signal, then try again.
        </p>
        {/* A full page load on purpose: it is what re-tests the connection. */}
        {/* eslint-disable-next-line @next/next/no-html-link-for-pages */}
        <a
          href="/"
          className="mt-8 inline-flex h-12 items-center rounded-full bg-ink px-7 text-sm font-semibold text-cream-50 hover:bg-ink-soft"
        >
          Try again
        </a>
      </div>
    </main>
  );
}
