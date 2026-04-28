"use client";

import { motion } from "framer-motion";
import { CountUp } from "@/components/motion/count-up";
import { Reveal, RevealStagger, revealItem } from "@/components/motion/reveal";

interface Stat {
  value: number;
  format?: (n: number) => string;
  prefix?: string;
  suffix?: string;
  label: string;
  hint?: string;
}

export function ImpactBand({
  stats,
}: {
  stats: { value: string; label: string; hint?: string }[];
}) {
  const items: Stat[] = stats.map((s) => {
    const numeric = Number(s.value.replace(/[^0-9.-]/g, ""));
    if (Number.isFinite(numeric) && numeric !== 0) {
      const isPercent = s.value.includes("%");
      const isCurrency = s.value.startsWith("$");
      return {
        value: numeric,
        prefix: isCurrency ? "$" : undefined,
        suffix: isPercent ? "%" : undefined,
        label: s.label,
        hint: s.hint,
      };
    }
    // Fallback for stats like "$0" — render as static text.
    return {
      value: 0,
      label: s.label,
      hint: s.hint,
      format: () => s.value,
    };
  });

  return (
    <section className="bg-ink text-cream-50">
      <div className="container py-20 md:py-28">
        <div className="grid gap-12 md:grid-cols-[1fr_2fr] md:items-end">
          <div>
            <span className="text-xs uppercase tracking-[0.18em] text-cream-100/60">
              Impact
            </span>
            <Reveal
              as="h2"
              className="mt-3 font-display text-5xl leading-[0.95] tracking-tight md:text-6xl"
            >
              <span>Numbers we&rsquo;re proud of.</span>
            </Reveal>
          </div>

          <RevealStagger
            className="grid gap-px overflow-hidden rounded-3xl bg-cream-100/10 sm:grid-cols-2 lg:grid-cols-4"
            amount={0.3}
          >
            {items.map((s) => (
              <motion.div
                key={s.label}
                variants={revealItem}
                className="flex flex-col gap-2 bg-ink p-6 md:p-7"
              >
                <dt className="text-xs uppercase tracking-[0.16em] text-cream-100/60">
                  {s.label}
                </dt>
                <dd className="font-display text-5xl tracking-tight md:text-6xl">
                  <CountUp
                    to={s.value}
                    prefix={s.prefix}
                    suffix={s.suffix}
                    format={s.format}
                  />
                </dd>
                {s.hint ? (
                  <p className="text-xs text-cream-100/60">{s.hint}</p>
                ) : null}
              </motion.div>
            ))}
          </RevealStagger>
        </div>
      </div>
    </section>
  );
}
