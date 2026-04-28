import Link from "next/link";
import type { Metadata } from "next";
import { CheckCircle2 } from "lucide-react";
import { Button } from "@/components/ui/button";

export const metadata: Metadata = {
  title: "Thank you",
  robots: { index: false },
};

export const dynamic = "force-dynamic";

interface PageProps {
  searchParams: Promise<{ id?: string }>;
}

export default async function DonateThanksPage({ searchParams }: PageProps) {
  const sp = await searchParams;
  const id = sp.id;

  return (
    <main className="grain flex flex-1 items-center">
      <div className="container py-20 md:py-28">
        <div className="mx-auto max-w-2xl text-center">
          <span className="inline-flex items-center gap-2 rounded-full border border-sage-dark/30 bg-sage/15 px-4 py-1.5 text-xs uppercase tracking-[0.18em] text-sage-dark">
            <CheckCircle2 className="h-3.5 w-3.5" />
            Donation received
          </span>
          <h1 className="mt-7 font-display text-5xl leading-[0.95] tracking-tight md:text-7xl">
            Thank you, sincerely.
          </h1>
          <p className="mt-6 text-lg text-ink-muted">
            A receipt is on its way. Your gift covers vaccines, surgery, or
            foster care for a dog still waiting — somewhere right now.
          </p>
          {id ? (
            <p className="mt-3 text-xs text-ink-muted">
              Reference:{" "}
              <span className="font-mono">{id.slice(0, 12)}</span>
            </p>
          ) : null}
          <div className="mt-10 flex flex-wrap justify-center gap-3">
            <Link href="/adopt">
              <Button>Browse dogs</Button>
            </Link>
            <Link href="/blog">
              <Button variant="outline">Read the blog</Button>
            </Link>
          </div>
        </div>
      </div>
    </main>
  );
}
