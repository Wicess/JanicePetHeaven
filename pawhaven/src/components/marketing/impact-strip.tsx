"use client";

import { motion } from "framer-motion";
import {
  HandHeart,
  PawPrint,
  ShieldCheck,
  Sparkles,
  type LucideIcon,
} from "lucide-react";
import { CountUp } from "@/components/motion/count-up";
import { RevealStagger, revealItem } from "@/components/motion/reveal";

interface Stat {
  value: string;
  label: string;
  hint?: string;
}

/**
 * Icons mapped by index. Keeps the public `Stat` shape simple while giving
 * each cell a small visual anchor that breaks up the all-numeric grid.
 */
const ICONS: LucideIcon[] = [PawPrint, ShieldCheck, HandHeart, Sparkles];

/**
 * Bold trust band — deep teal/blue surface with editorial stat cards:
 * each one has an icon tile, an index, a big animated number, a brand
 * accent rule, and a hint line. Stagger-revealed on scroll.
 */
export function ImpactStrip({ stats }: { stats: Stat[] }) {
  return (
    <section className="relative isolate overflow-hidden border-y border-ink/10 bg-teal-dark text-cream-50">
      {/* Soft brand glows for depth */}
      <div
        aria-hidden
        className="pointer-events-none absolute -left-32 top-1/2 h-72 w-72 -translate-y-1/2 rounded-full bg-cream-50/[0.05] [mask-image:radial-gradient(closest-side,#000,transparent)]"
      />
      <div
        aria-hidden
        className="pointer-events-none absolute -right-32 top-1/2 h-80 w-80 -translate-y-1/2 rounded-full bg-terracotta/[0.14] [mask-image:radial-gradient(closest-side,#000,transparent)]"
      />
      {/* Faint dotted grid for texture */}
      <div
        aria-hidden
        className="pointer-events-none absolute inset-0 opacity-[0.06] [background-image:radial-gradient(circle,#FAF7F2_1px,transparent_1px)] [background-size:22px_22px]"
      />

      <div className="container relative py-8 md:py-10">
        <RevealStagger
          delay={0.08}
          className="grid grid-cols-2 gap-x-6 gap-y-7 sm:gap-x-8 md:grid-cols-4 md:gap-x-0 md:divide-x md:divide-cream-50/15"
        >
          {stats.map((s, i) => {
            const Icon = ICONS[i] ?? Sparkles;
            const parsed = parseStat(s.value);
            return (
              <motion.div
                key={s.label}
                variants={revealItem}
                className={
                  "relative flex flex-col gap-2 sm:gap-2.5" +
                  (i > 0 ? " md:pl-5 lg:pl-8 xl:pl-10" : "") +
                  (i < stats.length - 1 ? " md:pr-5 lg:pr-0" : "")
                }
              >
                {/* Icon + index row */}
                <div className="flex items-start justify-between">
                  <span className="grid h-9 w-9 place-items-center rounded-lg border border-cream-50/15 bg-cream-50/[0.05] text-cream-50/90 backdrop-blur-sm">
                    <Icon className="h-[15px] w-[15px]" aria-hidden />
                  </span>
                  <span className="font-mono text-[10px] uppercase tracking-[0.22em] text-cream-50/35">
                    {String(i + 1).padStart(2, "0")}
                  </span>
                </div>

                {/* Label */}
                <span className="mt-1 text-[10px] font-bold uppercase tracking-[0.2em] text-cream-50/80 sm:text-[11px]">
                  {s.label}
                </span>

                {/* Big animated number */}
                <span className="font-sans text-3xl font-extrabold leading-[1] tracking-tight text-cream-50 sm:text-4xl lg:text-5xl">
                  {parsed ? (
                    <CountUp
                      to={parsed.num}
                      duration={1.8}
                      prefix={parsed.prefix}
                      suffix={parsed.suffix}
                      format={parsed.format}
                    />
                  ) : (
                    s.value
                  )}
                </span>

                {/* Accent rule — short brand-tone line under the number */}
                <span
                  aria-hidden
                  className="h-px w-10 bg-gradient-to-r from-terracotta-light/60 to-transparent"
                />

                {/* Hint */}
                {s.hint ? (
                  <span className="text-[11px] font-medium text-cream-50/65 sm:text-xs">
                    {s.hint}
                  </span>
                ) : null}
              </motion.div>
            );
          })}
        </RevealStagger>
      </div>
    </section>
  );
}

/**
 * Splits a display string like "1,284", "92%", "$0" into the parts CountUp
 * expects: numeric core + prefix/suffix + a formatter that re-applies commas.
 * Returns null when the string isn't parseable; caller falls back to literal.
 */
function parseStat(value: string): {
  num: number;
  prefix?: string;
  suffix?: string;
  format: (n: number) => string;
} | null {
  const m = value.match(/^([^\d.\-]*)([\d.,\-]+)([^\d.\-]*)$/);
  if (!m) return null;
  const prefix = m[1] || undefined;
  const suffix = m[3] || undefined;
  const numeric = Number(m[2].replace(/,/g, ""));
  if (Number.isNaN(numeric)) return null;
  const hadCommas = m[2].includes(",");
  const format = (n: number) =>
    hadCommas
      ? Math.round(n).toLocaleString("en-US")
      : String(Math.round(n));
  return { num: numeric, prefix, suffix, format };
}
