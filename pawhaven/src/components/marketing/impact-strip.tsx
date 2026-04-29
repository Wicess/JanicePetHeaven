"use client";

import { motion } from "framer-motion";
import { CountUp } from "@/components/motion/count-up";
import { RevealStagger, revealItem } from "@/components/motion/reveal";

interface Stat {
  value: string;
  label: string;
  hint?: string;
}

/**
 * Bold trust band — deep teal/blue surface, white solid sans throughout,
 * with stagger reveal + numeric count-up on scroll into view.
 */
export function ImpactStrip({ stats }: { stats: Stat[] }) {
  return (
    <section className="relative isolate overflow-hidden border-y border-ink/10 bg-teal-dark text-cream-50">
      {/* Soft brand glow — inner light accents to give the band depth */}
      <div
        aria-hidden
        className="pointer-events-none absolute -left-32 top-1/2 h-72 w-72 -translate-y-1/2 rounded-full bg-cream-50/[0.06] blur-3xl"
      />
      <div
        aria-hidden
        className="pointer-events-none absolute -right-32 top-1/2 h-72 w-72 -translate-y-1/2 rounded-full bg-terracotta/[0.16] blur-3xl"
      />

      <div className="container relative py-7 md:py-9">
        <RevealStagger
          delay={0.08}
          className="grid grid-cols-2 gap-6 sm:gap-8 lg:grid-cols-4 lg:divide-x lg:divide-cream-50/20"
        >
          {stats.map((s, i) => {
            const parsed = parseStat(s.value);
            return (
              <motion.div
                key={s.label}
                variants={revealItem}
                className={
                  "flex flex-col gap-1 sm:gap-1.5" +
                  (i > 0 ? " lg:pl-8 xl:pl-10" : "")
                }
              >
                <span className="text-[10px] font-bold uppercase tracking-[0.2em] text-cream-50/80 sm:text-[11px]">
                  {s.label}
                </span>
                <span className="font-sans text-3xl font-extrabold leading-[1] tracking-tight text-cream-50 sm:text-4xl md:text-5xl">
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
                {s.hint ? (
                  <span className="text-[11px] font-medium text-cream-50/75 sm:text-xs">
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
