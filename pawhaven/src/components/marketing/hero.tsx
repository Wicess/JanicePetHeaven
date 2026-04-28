"use client";

import * as React from "react";
import Link from "next/link";
import Image from "next/image";
import { useRouter } from "next/navigation";
import { ArrowRight, MapPin, Search } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Tag } from "@/components/ui/tag";

const QUICK_FILTERS = [
  { label: "Puppies", query: "ageMax=12" },
  { label: "Small dogs", query: "size=SMALL" },
  { label: "Calm seniors", query: "ageMin=84&energy=LOW" },
  { label: "Good with kids", query: "kids=YES" },
  { label: "House-trained", query: "houseTrained=true" },
];

export function Hero({
  petCount,
}: {
  petCount: number;
}) {
  const [zip, setZip] = React.useState("");
  const router = useRouter();

  const onSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const params = new URLSearchParams();
    if (zip.trim()) params.set("zip", zip.trim());
    router.push(`/adopt${params.size ? `?${params}` : ""}`);
  };

  return (
    <section className="relative overflow-hidden">
      <div className="container relative grid items-center gap-12 pb-24 pt-16 md:gap-14 md:pb-32 md:pt-24 lg:grid-cols-[1.05fr_1fr] lg:pt-20">
        <div className="relative z-10">
          <span className="inline-flex items-center gap-2 rounded-full border border-ink/10 bg-cream-50 px-3 py-1 text-xs uppercase tracking-[0.18em] text-ink-muted">
            <span className="h-1.5 w-1.5 rounded-full bg-terracotta" />
            {petCount} dogs ready to meet you
          </span>

          <h1 className="mt-7 font-display text-[clamp(3rem,8vw,7rem)] leading-[0.93] tracking-tight text-balance">
            A kinder way to find{" "}
            <em className="italic text-terracotta">your dog.</em>
          </h1>

          <p className="mt-7 max-w-xl text-lg text-ink-muted md:text-xl">
            Search every adoptable dog in our network, apply in minutes, and
            meet your match — in person or by video. We&apos;ll handle the rest.
          </p>

          <form
            onSubmit={onSubmit}
            className="mt-9 flex max-w-lg flex-col gap-2 rounded-full border border-ink/10 bg-cream-50 p-2 sm:flex-row sm:items-center sm:gap-1"
          >
            <div className="flex flex-1 items-center gap-2 px-4">
              <MapPin className="h-4 w-4 text-ink-muted" aria-hidden />
              <input
                value={zip}
                onChange={(e) => setZip(e.target.value)}
                inputMode="numeric"
                placeholder="ZIP code or city"
                className="w-full bg-transparent py-3 text-sm text-ink outline-none placeholder:text-ink-muted/70"
                aria-label="Location"
              />
            </div>
            <Button type="submit" className="sm:flex-shrink-0">
              <Search className="h-4 w-4" />
              Find a dog
            </Button>
          </form>

          <div className="mt-6 flex flex-wrap gap-2">
            {QUICK_FILTERS.map((f) => (
              <Link key={f.label} href={`/adopt?${f.query}`} className="contents">
                <Tag>{f.label}</Tag>
              </Link>
            ))}
          </div>

          <div className="mt-12 flex items-center gap-6 text-sm text-ink-muted">
            <Link
              href="/adoption-process"
              className="inline-flex items-center gap-1 hover:text-ink"
            >
              How it works <ArrowRight className="h-3.5 w-3.5" />
            </Link>
            <Link
              href="/foster"
              className="inline-flex items-center gap-1 hover:text-ink"
            >
              Become a foster <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>
        </div>

        <div className="relative">
          <div className="relative aspect-[4/5] overflow-hidden rounded-[2.5rem] bg-cream-200 shadow-[0_40px_80px_-30px_rgba(17,17,15,0.25)]">
            <Image
              src="https://images.unsplash.com/photo-1583511655857-d19b40a7a54e?auto=format&fit=crop&w=1400&q=85"
              alt="A calm dog gazing into the distance"
              fill
              priority
              sizes="(max-width: 1024px) 90vw, 45vw"
              className="object-cover"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-ink/35 via-transparent to-transparent" />
          </div>

          <div className="absolute -bottom-6 -left-4 hidden rotate-[-3deg] sm:block">
            <div className="rounded-3xl border border-ink/10 bg-cream-50 p-4 shadow-xl">
              <div className="flex items-center gap-3">
                <div className="grid h-10 w-10 place-items-center rounded-full bg-sage/30 font-display text-sm text-sage-dark">
                  W
                </div>
                <div>
                  <p className="font-display text-base">Willow · 18 mo</p>
                  <p className="text-xs text-ink-muted">
                    Adopted last Saturday
                  </p>
                </div>
              </div>
            </div>
          </div>

          <div className="absolute -top-4 right-4 hidden rotate-[2deg] md:block">
            <div className="rounded-2xl border border-ink/10 bg-cream-50 px-4 py-2 shadow-lg">
              <p className="text-xs uppercase tracking-[0.16em] text-ink-muted">
                This month
              </p>
              <p className="font-display text-2xl tracking-tight">
                128 adoptions
              </p>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
