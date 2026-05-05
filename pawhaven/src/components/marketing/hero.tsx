"use client";

import * as React from "react";
import Link from "next/link";
import Image from "next/image";
import { motion } from "framer-motion";
import {
  ArrowRight,
  Heart,
  MapPin,
  Search,
  ShieldCheck,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Marquee } from "@/components/motion/marquee";
import { easeOutExpo } from "@/lib/motion";
import { cn, formatPetAge } from "@/lib/utils";

interface DeckPet {
  id: string;
  slug: string;
  name: string;
  breedPrimary: string | null;
  breedSecondary: string | null;
  ageMonths: number | null;
  primaryPhoto?: { url: string; altText: string | null } | null;
}

interface HeroProps {
  petCount: number;
  deckPets: DeckPet[];
}

const ADOPTER_PINGS = [
  "Maya & Rufus · Austin, TX · 2 days ago",
  "Hugo & Birdie · Brooklyn, NY · 4 days ago",
  "Priya & Wallace · Denver, CO · 6 days ago",
  "Joon & Olive · Seattle, WA · 1 week ago",
  "Talia & Bear · Chicago, IL · 1 week ago",
  "Arun & Pepper · San Diego, CA · 2 weeks ago",
];

export function Hero({ petCount, deckPets }: HeroProps) {
  // Always render exactly 3 cards. Pad with the same pet if we don't have enough.
  const cards: DeckPet[] = [];
  for (let i = 0; i < 3; i++) {
    cards.push(deckPets[i] ?? deckPets[0]);
  }

  return (
    <section
      className={cn(
        "relative isolate flex flex-col overflow-hidden bg-cream-100",
        // Fills the viewport minus the 5rem (80px) sticky header on md+
        "md:min-h-[calc(100svh-5rem)]",
      )}
    >
      {/* Ambient backdrop — dotted grid + soft brand orbs for depth */}
      <BackgroundFx />

      {/* Top live ticker */}
      <TopTicker petCount={petCount} />

      {/* Main composition — flex-1 so it expands and vertically centers content */}
      <div className="relative flex flex-1 items-center">
        <div className="container py-10 md:py-12 lg:py-10 xl:py-14">
          <div className="grid items-center gap-10 md:grid-cols-[1.15fr_1fr] md:gap-10 lg:gap-14 xl:gap-20">
            {/* LEFT — type, copy, CTAs, trust, stats */}
            <motion.div
              initial={{ opacity: 0, y: 18 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.85, ease: easeOutExpo }}
              className="order-2 md:order-1"
            >
              <h1 className="font-display text-[clamp(3rem,9vw,8rem)] leading-[0.86] tracking-tight">
                <span className="block">Adopt</span>
                <span className="block">
                  your <em className="italic text-terracotta">sunshine.</em>
                </span>
              </h1>

              <p className="mt-6 max-w-xl text-base leading-relaxed text-ink-muted sm:text-lg">
                Every dog you see is real, vetted, and photographed by a person
                who knows them. Apply in minutes, meet by video across all 50
                states, and bring your match home — most adoptions close inside
                a week.
              </p>

              <div className="mt-7 flex flex-wrap items-center gap-3">
                <Link href="/adopt">
                  <Button size="lg">
                    <Search className="h-4 w-4" />
                    Find a dog
                  </Button>
                </Link>
                <Link href="/foster">
                  <Button size="lg" variant="outline">
                    <Heart className="h-4 w-4" />
                    Foster instead
                  </Button>
                </Link>
              </div>

              {/* Trust strip — quiet, mono, brand-ink accents */}
              <ul className="mt-8 flex flex-wrap items-center gap-x-5 gap-y-2 font-mono text-[10px] uppercase tracking-[0.18em] text-ink-muted">
                <li className="inline-flex items-center gap-1.5">
                  <ShieldCheck className="h-3.5 w-3.5 text-teal-dark" />
                  Vet-checked
                </li>
                <li
                  aria-hidden
                  className="hidden h-1 w-1 rounded-full bg-ink/20 sm:inline-block"
                />
                <li className="inline-flex items-center gap-1.5">
                  <MapPin className="h-3.5 w-3.5 text-teal-dark" />
                  2,000+ partner shelters
                </li>
                <li
                  aria-hidden
                  className="hidden h-1 w-1 rounded-full bg-ink/20 sm:inline-block"
                />
                <li>$0 application fee</li>
              </ul>

              {/* Stat strip — fractional/data feel */}
              <div className="mt-9 grid max-w-xl grid-cols-3 gap-4 border-t border-ink/10 pt-6 sm:gap-6 sm:pt-7">
                <Stat label="Adoptions / mo" value="128" />
                <Stat
                  label="Stay rate"
                  value={
                    <>
                      92<span className="text-base text-ink-muted">%</span>
                    </>
                  }
                />
                <Stat
                  label="Adopter rating"
                  value={
                    <>
                      4.9
                      <span className="text-base text-ink-muted">/5</span>
                    </>
                  }
                />
              </div>
            </motion.div>

            {/* RIGHT — match deck */}
            <div
              className={cn(
                "relative order-1 mx-auto w-full md:order-2",
                "h-[400px] max-w-[400px] sm:h-[460px] sm:max-w-[440px]",
                "md:h-[440px] md:max-w-[360px]",
                "lg:h-[560px] lg:max-w-[500px] xl:h-[620px] xl:max-w-[540px]",
              )}
            >
              <DeckCard pet={cards[2]} index={2} position="left" />
              <DeckCard pet={cards[1]} index={1} position="right" />
              <DeckCard pet={cards[0]} index={0} position="front" featured />
            </div>
          </div>
        </div>
      </div>

      {/* Bottom marquee — recent adopter pings */}
      <BottomMarquee />
    </section>
  );
}

function BackgroundFx() {
  return (
    <>
      {/* Dotted grid texture — subtle, futuristic */}
      <div
        aria-hidden
        className="pointer-events-none absolute inset-0 opacity-[0.05] [background-image:radial-gradient(circle,#11110F_1px,transparent_1px)] [background-size:22px_22px]"
      />
      {/* Brand orb — teal, top-left */}
      <div
        aria-hidden
        className="pointer-events-none absolute -left-32 top-10 h-[420px] w-[420px] rounded-full bg-teal/20 blur-3xl lg:opacity-70"
      />
      {/* Brand orb — terracotta, bottom-right */}
      <div
        aria-hidden
        className="pointer-events-none absolute -bottom-24 -right-24 h-[460px] w-[460px] rounded-full bg-terracotta/15 blur-3xl lg:opacity-80"
      />
    </>
  );
}

function TopTicker({ petCount }: { petCount: number }) {
  return (
    <div className="relative border-b border-ink/10">
      <div className="container flex h-10 items-center justify-between gap-4 font-mono text-[10px] uppercase tracking-[0.18em] text-ink-muted">
        <span className="inline-flex items-center gap-2">
          <span className="relative flex h-1.5 w-1.5">
            <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-emerald-500 opacity-70" />
            <span className="relative inline-flex h-1.5 w-1.5 rounded-full bg-emerald-500" />
          </span>
          <span className="hidden sm:inline">LIVE ·</span>
          {petCount} dogs · 38 states
        </span>
        <span className="hidden md:inline">
          Updated minutes ago · Verified by partner shelters
        </span>
        <span className="hidden font-medium text-ink sm:inline md:hidden">
          EST 2021 · AUSTIN, TX
        </span>
        <span className="font-medium text-ink sm:hidden">ADS</span>
      </div>
    </div>
  );
}

function BottomMarquee() {
  return (
    <div className="relative border-t border-ink/10 bg-cream-50/60 backdrop-blur-sm">
      <div className="container flex h-10 items-center gap-4 font-mono text-[10px] uppercase tracking-[0.18em] text-ink-muted">
        <span className="inline-flex shrink-0 items-center gap-1.5 font-medium text-ink">
          <span className="h-1 w-1 rounded-full bg-terracotta" />
          Recent
        </span>
        <Marquee
          duration={42}
          className="flex-1"
          itemClassName="px-0"
          items={ADOPTER_PINGS.map((p, i) => (
            <span key={i} className="whitespace-nowrap">
              {p}
            </span>
          ))}
          separator={
            <span aria-hidden className="text-ink/25">
              ◆
            </span>
          }
        />
        <span className="hidden shrink-0 items-center gap-2 text-ink sm:inline-flex">
          <ArrowRight className="h-3 w-3" />
          03 new this week
        </span>
      </div>
    </div>
  );
}

function Stat({
  label,
  value,
}: {
  label: string;
  value: React.ReactNode;
}) {
  return (
    <div>
      <p className="font-mono text-[10px] uppercase tracking-[0.18em] text-ink-muted">
        {label}
      </p>
      <p className="mt-1 font-display text-2xl leading-none tracking-tight sm:text-3xl">
        {value}
      </p>
    </div>
  );
}

function DeckCard({
  pet,
  index,
  position,
  featured,
}: {
  pet: DeckPet | undefined;
  index: number;
  position: "front" | "left" | "right";
  featured?: boolean;
}) {
  if (!pet) return null;

  const placement = {
    front:
      "bottom-0 left-1/2 z-30 w-[78%] -translate-x-1/2 sm:w-[68%] lg:w-[62%]",
    left: "top-2 left-0 z-10 w-[64%] sm:w-[58%] lg:w-[52%]",
    right: "top-6 right-0 z-20 w-[64%] sm:w-[58%] lg:w-[52%]",
  }[position];

  const rotate = {
    front: -2,
    left: -9,
    right: 7,
  }[position];

  const breed =
    [pet.breedPrimary, pet.breedSecondary].filter(Boolean).join(" · ") ||
    "Mixed breed";
  const idShort = pet.id.slice(-4).toUpperCase();

  return (
    <motion.div
      initial={{ opacity: 0, y: 30, rotate: 0 }}
      animate={{ opacity: 1, y: 0, rotate }}
      transition={{
        delay: 0.25 + index * 0.12,
        duration: 0.9,
        ease: easeOutExpo,
      }}
      className={cn("absolute", placement)}
      style={{ transformOrigin: "center bottom" }}
    >
      <Link
        href={`/adopt/${pet.slug}`}
        className={cn(
          "group block rounded-[1.25rem] bg-cream-50 p-2 shadow-[0_30px_60px_-25px_rgba(17,17,15,0.35)]",
          "border-2 transition hover:-translate-y-1 hover:shadow-[0_40px_80px_-30px_rgba(17,17,15,0.45)]",
          featured ? "border-ink" : "border-ink/10",
        )}
      >
        <div className="relative aspect-square overflow-hidden rounded-[0.9rem] bg-cream-200">
          {pet.primaryPhoto ? (
            <Image
              src={pet.primaryPhoto.url}
              alt={pet.primaryPhoto.altText ?? pet.name}
              fill
              priority={featured}
              quality={90}
              sizes="(max-width: 1024px) 60vw, 320px"
              className="object-cover transition-transform duration-700 ease-out group-hover:scale-105"
            />
          ) : null}

          {featured ? (
            <span className="absolute left-2.5 top-2.5 inline-flex items-center gap-1 rounded-full bg-cream-50 px-2 py-1 font-mono text-[9px] uppercase tracking-[0.18em] text-ink shadow-sm">
              <span className="h-1 w-1 rounded-full bg-terracotta" />
              Featured match
            </span>
          ) : null}

          <span className="absolute right-2.5 top-2.5 rounded-full bg-ink/85 px-2 py-0.5 font-mono text-[9px] uppercase tracking-[0.18em] text-cream-50 backdrop-blur">
            #{idShort}
          </span>
        </div>

        <div className="flex items-end justify-between gap-2 px-2 py-3">
          <div className="min-w-0">
            <p className="truncate font-display text-base leading-tight tracking-tight sm:text-lg">
              {pet.name}
            </p>
            <p className="truncate text-[11px] text-ink-muted">{breed}</p>
          </div>
          <span className="flex-shrink-0 rounded-full bg-cream-200 px-2 py-0.5 font-mono text-[10px] text-ink-muted">
            {formatPetAge(pet.ageMonths)}
          </span>
        </div>
      </Link>
    </motion.div>
  );
}
