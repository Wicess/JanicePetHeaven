"use client";

import * as React from "react";
import Link from "next/link";
import { Button } from "@/components/ui/button";

export default function Error({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  React.useEffect(() => {
    console.error(error);
  }, [error]);

  return (
    <main className="grain flex flex-1 items-center">
      <div className="container py-24 md:py-32">
        <span className="inline-flex items-center gap-2 rounded-full border border-ink/10 bg-cream-50 px-3 py-1 text-xs uppercase tracking-[0.18em] text-ink-muted">
          <span className="h-1.5 w-1.5 rounded-full bg-terracotta" />
          Something went wrong
        </span>
        <h1 className="mt-6 max-w-3xl font-display text-5xl leading-[0.95] tracking-tight md:text-7xl">
          We hit a small{" "}
          <em className="italic text-terracotta">snag.</em>
        </h1>
        <p className="mt-6 max-w-xl text-lg text-ink-muted">
          Try again — and if it keeps happening, drop us a line. Our team will
          take a look.
        </p>
        {error?.digest ? (
          <p className="mt-3 text-xs text-ink-muted/70">
            Reference: <span className="font-mono">{error.digest}</span>
          </p>
        ) : null}
        <div className="mt-10 flex flex-wrap gap-3">
          <Button onClick={reset}>Try again</Button>
          <Link href="/">
            <Button variant="outline">Back to home</Button>
          </Link>
          <Link href="/contact">
            <Button variant="ghost">Contact support</Button>
          </Link>
        </div>
      </div>
    </main>
  );
}
