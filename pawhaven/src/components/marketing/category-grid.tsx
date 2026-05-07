"use client";

import Link from "next/link";
import { motion } from "framer-motion";
import {
  Calendar,
  HandHeart,
  Heart,
  PawPrint,
  ShoppingBag,
  Users,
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

const CATEGORIES: CategoryCard[] = [
  {
    href: "/adopt",
    label: "Adopt a dog",
    blurb: "Browse every dog in our U.S. network.",
    cta: "Find a match",
    icon: PawPrint,
    iconBg: "bg-terracotta/15",
    accent: "text-terracotta-dark",
  },
  {
    href: "/foster",
    label: "Foster a dog",
    blurb: "Open your home for a few weeks.",
    cta: "Become a foster",
    icon: HandHeart,
    iconBg: "bg-teal/15",
    accent: "text-teal-dark",
  },
  {
    href: "/volunteer",
    label: "Volunteer",
    blurb: "Walking, transport, photography, events.",
    cta: "Sign up",
    icon: Users,
    iconBg: "bg-sage/40",
    accent: "text-sage-dark",
  },
  {
    href: "/shop",
    label: "Shop supplies",
    blurb: "Curated gear that funds rescue.",
    cta: "Visit the shop",
    icon: ShoppingBag,
    iconBg: "bg-cream-200",
    accent: "text-ink",
  },
  {
    href: "/donate",
    label: "Donate",
    blurb: "Cover vaccines, surgery, foster care.",
    cta: "Give today",
    icon: Heart,
    iconBg: "bg-terracotta-light/40",
    accent: "text-terracotta-dark",
  },
  {
    href: "/events",
    label: "Events",
    blurb: "Adoption fairs, fundraisers, meet-ups.",
    cta: "See upcoming",
    icon: Calendar,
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
              How can we help?
            </h2>
          </div>
          <p className="max-w-md text-[13px] leading-relaxed text-ink-muted md:justify-self-end md:text-right">
            Whether you&apos;re ready to adopt today or curious about
            fostering, pick a path. We&apos;ll take it from there.
          </p>
        </div>

        {/* Grid — staggered reveal on scroll-in */}
        <RevealStagger
          delay={0.07}
          amount={0.2}
          className="mt-6 grid gap-3 sm:grid-cols-2 lg:grid-cols-3"
        >
          {CATEGORIES.map((c, i) => (
            <motion.li key={c.href} variants={revealItem}>
              <Link
                href={c.href}
                className={cn(
                  "group relative flex h-full flex-col gap-3 overflow-hidden rounded-xl border border-ink/10 bg-cream-50 p-4 transition",
                  "hover:-translate-y-0.5 hover:border-ink/25 hover:shadow-[0_22px_50px_-30px_rgba(17,17,15,0.22)] active:scale-[0.99]",
                )}
              >
                {/* Step index — top-right, mono */}
                <span className="absolute right-3.5 top-3.5 font-mono text-[9px] uppercase tracking-[0.2em] text-ink-muted/70">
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
                  <h3 className="font-display text-lg leading-tight tracking-tight">
                    {c.label}
                  </h3>
                  <p className="mt-1 text-[13px] leading-snug text-ink-muted">
                    {c.blurb}
                  </p>
                </div>

                <span
                  className={cn(
                    "mt-auto inline-flex items-center gap-1 text-[13px] font-medium",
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
