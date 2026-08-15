"use client";

import * as React from "react";
import Image from "next/image";
import { motion, useScroll, useTransform } from "framer-motion";
import { Reveal } from "@/components/motion/reveal";

const QUOTE_WORDS = [
  "We",
  "thought",
  "we",
  "were",
  "saving",
  "her.",
  "Turns",
  "out",
  "she",
  "saved",
  "us.",
];

export function TestimonialReveal() {
  const ref = React.useRef<HTMLElement>(null);
  const { scrollYProgress } = useScroll({
    target: ref,
    offset: ["start end", "end start"],
  });
  const imageY = useTransform(scrollYProgress, [0, 1], [0, -100]);

  return (
    <section
      ref={ref}
      className="relative isolate overflow-hidden border-t border-ink/10 bg-ink text-cream-50"
    >
      <motion.div style={{ y: imageY }} className="absolute inset-0 -z-10">
        <Image
          src="https://images.unsplash.com/photo-1587300003388-59208cc962cb?auto=format&fit=crop&w=2000&q=85"
          alt=""
          fill
          sizes="100vw"
          className="object-cover opacity-30"
          aria-hidden
        />
      </motion.div>
      <div className="absolute inset-0 -z-10 bg-gradient-to-b from-ink via-ink/85 to-ink" />

      <div className="container py-32 md:py-48">
        <Reveal as="span" className="text-xs uppercase tracking-[0.18em] text-cream-100/60">
          <span>From an adopter, last fall</span>
        </Reveal>

        <p
          className="mt-8 font-display text-[clamp(3rem,8vw,7.5rem)] leading-[1] tracking-tight text-balance"
          aria-label={QUOTE_WORDS.join(" ")}
        >
          {QUOTE_WORDS.map((word, i) => (
            <motion.span
              key={`${word}-${i}`}
              className="inline-block pr-[0.18em]"
              initial={{ opacity: 0.18, y: 0 }}
              whileInView={{ opacity: 1 }}
              viewport={{ once: true, amount: 0.4 }}
              transition={{
                delay: i * 0.06,
                duration: 0.7,
                ease: [0.16, 1, 0.3, 1],
              }}
            >
              {word}
            </motion.span>
          ))}
        </p>

        <Reveal as="p" className="mt-10 max-w-md text-cream-100/70" delay={0.4}>
          <span>
            — Marisol & Cocoa <span className="opacity-50">· Raleigh, NC</span>
          </span>
        </Reveal>
      </div>
    </section>
  );
}
