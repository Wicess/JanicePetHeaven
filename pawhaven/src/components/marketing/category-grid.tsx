"use client";

import Link from "next/link";
import { motion } from "framer-motion";
import {
  ClipboardList,
  Heart,
  PawPrint,
  Plane,
  ShieldCheck,
  Sparkles,
  type LucideIcon,
} from "lucide-react";
import { ArrowRight } from "lucide-react";
import { cn } from "@/lib/utils";
import { RevealStagger, revealItem } from "@/components/motion/reveal";

interface CategoryCard {
  href: string;
  label: string;
  blurb: string;
  cta: string;
  icon: LucideIcon;
  /** Soft tint applied to the icon tile only — keeps card surfaces unified. */
  iconBg: string;
  /** Foreground colour for the icon glyph + arrow + CTA word. */
  accent: string;
}

/* Buyer paths, each a keyword-anchored link to a page built to rank for it.
   The grid used to offer Foster, Volunteer, Donate and Events — a rescue's
   menu on a breeder's homepage, and nothing a puppy buyer was looking for. */
const CATEGORIES: CategoryCard[] = [
  {
    href: "/breeds/french-bulldog",
    label: "French Bulldog puppies",
    blurb: "Smooth and fluffy coats, BOAS-graded parents.",
    cta: "See Frenchies",
    icon: PawPrint,
    iconBg: "bg-terracotta/15",
    accent: "text-terracotta-dark",
  },
  {
    href: "/breeds/cavapoo",
    label: "Cavapoo puppies",
    blurb: "Toy and mini, F1 and F1B, heart-tested lines.",
    cta: "See Cavapoos",
    icon: Heart,
    iconBg: "bg-teal/15",
    accent: "text-teal-dark",
  },
  {
    href: "/breeds/poodle",
    label: "Poodle puppies",
    blurb: "Toy and Miniature, DNA-tested parents.",
    cta: "See Poodles",
    icon: Sparkles,
    iconBg: "bg-sage/40",
    accent: "text-sage-dark",
  },
  {
    href: "/puppies-for-sale",
    label: "Delivery to your state",
    blurb: "Driven to your door or flown with a flight nanny.",
    cta: "Find your state",
    icon: Plane,
    iconBg: "bg-cream-200",
    accent: "text-ink",
  },
  {
    href: "/adoption-process",
    label: "How buying works",
    blurb: "Video call, reserve, vet check, delivery.",
    cta: "See the steps",
    icon: ClipboardList,
    iconBg: "bg-terracotta-light/40",
    accent: "text-terracotta-dark",
  },
  {
    href: "/faq",
    label: "Health guarantee & FAQ",
    blurb: "What's included, deposits, and guarantees.",
    cta: "Read the answers",
    icon: ShieldCheck,
    iconBg: "bg-teal-soft",
    accent: "text-teal-dark",
  },
];

export function CategoryGrid() {
  return (
    <section className="grain relative isolate overflow-hidden border-y border-ink/10 bg-stone-200/55">
      {/* Editorial column-ruler — fine vertical guides, paper-feel */}
      <div
        aria-hidden
        className="pointer-events-none absolute inset-0 opacity-[0.05] [background-image:repeating-linear-gradient(90deg,#11110F_0,#11110F_1px,transparent_1px,transparent_88px)]"
      />

      <div className="container relative py-8 md:py-10">
        {/* Header */}
        <div className="grid gap-3 md:grid-cols-[auto_1fr] md:items-end md:gap-10">
          <div>
            <span className="inline-flex items-center gap-2 font-mono text-[10px] uppercase tracking-[0.22em] text-ink-muted">
              <span className="h-px w-6 bg-teal-dark/60" />
              Where to start
            </span>
            <h2 className="mt-2 font-display text-2xl leading-[1.05] tracking-tight sm:text-3xl md:text-4xl">
              Find your puppy
            </h2>
          </div>
          <p className="max-w-md text-[13px] leading-relaxed text-ink-muted md:justify-self-end md:text-right">
            Start with a breed, check delivery to your state, or read how
            buying a puppy from us works — from first video call to handover.
          </p>
        </div>

        {/* Grid — staggered reveal on scroll-in */}
        <RevealStagger
          as="ul"
          delay={0.07}
          amount={0.2}
          className="mt-6 grid grid-cols-2 gap-2.5 sm:gap-3 md:grid-cols-3"
        >
          {CATEGORIES.map((c, i) => (
            <motion.li key={c.href} variants={revealItem}>
              <Link
                href={c.href}
                className={cn(
                  "group relative flex h-full flex-col gap-2.5 overflow-hidden rounded-xl border border-ink/10 bg-cream-50 p-3.5 transition sm:gap-3 sm:p-4",
                  "hover:-translate-y-0.5 hover:border-ink/25 hover:shadow-[0_22px_50px_-30px_rgba(17,17,15,0.22)] active:scale-[0.99]",
                )}
              >
                {/* Step index — top-right, mono */}
                <span className="absolute right-3 top-3 font-mono sm:right-3.5 sm:top-3.5 text-[9px] uppercase tracking-[0.2em] text-ink-muted/70">
                  {String(i + 1).padStart(2, "0")}
                </span>

                {/* Icon tile — carries brand color, card surface stays unified */}
                <span
                  className={cn(
                    "grid h-9 w-9 place-items-center rounded-lg",
                    c.iconBg,
                    c.accent,
                  )}
                >
                  <c.icon className="h-[18px] w-[18px]" aria-hidden />
                </span>

                <div>
                  <h3 className="font-display text-[15px] leading-tight tracking-tight min-[400px]:text-base sm:text-lg">
                    {c.label}
                  </h3>
                  <p className="mt-1 text-xs leading-snug text-ink-muted sm:text-[13px]">
                    {c.blurb}
                  </p>
                </div>

                <span
                  className={cn(
                    "mt-auto inline-flex items-center gap-1 text-xs font-medium sm:text-[13px]",
                    c.accent,
                  )}
                >
                  {c.cta}
                  <ArrowRight className="h-3.5 w-3.5 transition-transform duration-300 group-hover:translate-x-1" />
                </span>

                {/* Bottom accent rule — sweeps in on hover */}
                <span
                  aria-hidden
                  className={cn(
                    "absolute inset-x-4 bottom-0 h-px origin-left scale-x-0 bg-current opacity-30 transition-transform duration-500 ease-out group-hover:scale-x-100",
                    c.accent,
                  )}
                />
              </Link>
            </motion.li>
          ))}
        </RevealStagger>
      </div>
    </section>
  );
}
