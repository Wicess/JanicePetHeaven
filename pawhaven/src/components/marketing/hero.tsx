"use client";

import * as React from "react";
import Link from "next/link";
import Image from "next/image";
import { motion } from "framer-motion";
import { useRouter } from "next/navigation";
import { ArrowRight, MapPin, Search, Star } from "lucide-react";
import { Button } from "@/components/ui/button";
import { easeOutExpo } from "@/lib/motion";

const QUICK_LINKS = [
  "Browse all dogs",
  "Newest arrivals",
  "Senior dogs",
  "Puppies",
];

export function Hero({ petCount }: { petCount: number }) {
  const [zip, setZip] = React.useState("");
  const router = useRouter();

  const onSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const params = new URLSearchParams();
    if (zip.trim()) params.set("zip", zip.trim());
    router.push(`/adopt${params.size ? `?${params}` : ""}`);
  };

  return (
    <section className="bg-cream-100">
      <div className="container py-12 md:py-16 lg:py-20">
        <div className="grid items-center gap-10 lg:grid-cols-[1.15fr_1fr] lg:gap-16">
          <motion.div
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, ease: easeOutExpo }}
          >
            <span className="inline-flex items-center gap-2 rounded-full border border-ink/10 bg-cream-50 px-3 py-1 text-xs uppercase tracking-[0.18em] text-ink-muted">
              <span className="h-1.5 w-1.5 rounded-full bg-terracotta" />
              {petCount} dogs · adopt across the U.S.
            </span>

            <h1 className="mt-6 font-display text-[clamp(2.75rem,7vw,5.75rem)] leading-[0.96] tracking-tight text-balance">
              Find your{" "}
              <em className="italic text-terracotta">best friend</em> today.
            </h1>

            <p className="mt-5 max-w-xl text-lg text-ink-muted">
              Search every adoptable dog in our U.S. network. Apply online,
              meet your match by video or in person, and bring them home —
              usually within a week.
            </p>

            <form
              onSubmit={onSubmit}
              className="mt-7 flex max-w-lg flex-col gap-2 rounded-full border border-ink/10 bg-cream-50 p-2 shadow-[0_2px_18px_-12px_rgba(17,17,15,0.18)] sm:flex-row sm:items-center sm:gap-1"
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

            <div className="mt-5 flex flex-wrap items-center gap-x-5 gap-y-2 text-sm text-ink-muted">
              <span className="text-xs uppercase tracking-[0.16em]">
                Or browse:
              </span>
              {QUICK_LINKS.map((q, i) => (
                <Link
                  key={q}
                  href={
                    i === 1
                      ? "/adopt?sort=newest"
                      : i === 2
                        ? "/adopt?ageMin=84"
                        : i === 3
                          ? "/adopt?ageMax=12"
                          : "/adopt"
                  }
                  className="underline-offset-4 transition hover:text-ink hover:underline"
                >
                  {q}
                </Link>
              ))}
            </div>

            <div className="mt-10 flex items-center gap-5 border-t border-ink/10 pt-6 text-sm text-ink-muted">
              <div className="flex items-center gap-1 text-amber-500">
                {[0, 1, 2, 3, 4].map((i) => (
                  <Star key={i} className="h-4 w-4 fill-current" />
                ))}
              </div>
              <p>
                <span className="font-medium text-ink">4.9 / 5</span> from
                1,200+ adopters across the U.S.
              </p>
            </div>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 1, ease: easeOutExpo, delay: 0.1 }}
            className="relative"
          >
            <div className="relative aspect-[4/5] overflow-hidden rounded-[2.25rem] bg-cream-200 shadow-[0_30px_60px_-30px_rgba(17,17,15,0.2)]">
              <Image
                src="https://images.unsplash.com/photo-1583511655857-d19b40a7a54e?auto=format&fit=crop&w=1400&q=85"
                alt="A calm Border Collie mix gazing into the sunlight"
                fill
                priority
                sizes="(max-width: 1024px) 90vw, 45vw"
                className="object-cover"
              />
            </div>

            {/* Floating mini-card top-left */}
            <motion.div
              initial={{ opacity: 0, x: -20, rotate: -3 }}
              animate={{ opacity: 1, x: 0, rotate: -3 }}
              transition={{ delay: 0.7, duration: 0.7, ease: easeOutExpo }}
              className="absolute -left-3 top-10 hidden rounded-2xl border border-ink/10 bg-cream-50 p-3 shadow-lg sm:block"
            >
              <div className="flex items-center gap-3">
                <div className="grid h-10 w-10 place-items-center rounded-full bg-sage/30 font-display text-sm text-sage-dark">
                  W
                </div>
                <div>
                  <p className="font-display text-sm">Willow</p>
                  <p className="text-[11px] text-ink-muted">
                    18 mo · Border Collie
                  </p>
                </div>
              </div>
            </motion.div>

            {/* Floating mini-card bottom-right */}
            <motion.div
              initial={{ opacity: 0, y: 16, rotate: 0 }}
              animate={{ opacity: 1, y: 0, rotate: 3 }}
              transition={{ delay: 0.9, duration: 0.7, ease: easeOutExpo }}
              className="absolute -bottom-5 right-4 hidden rounded-2xl border border-ink/10 bg-cream-50 px-4 py-3 shadow-lg md:block"
            >
              <p className="text-[11px] uppercase tracking-[0.16em] text-ink-muted">
                This month
              </p>
              <p className="font-display text-2xl tracking-tight">
                128 adoptions
              </p>
            </motion.div>
          </motion.div>
        </div>
      </div>
    </section>
  );
}
