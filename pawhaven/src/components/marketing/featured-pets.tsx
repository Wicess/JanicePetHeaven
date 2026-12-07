"use client";

import { motion } from "framer-motion";
import { PetCard, type PetCardData } from "@/components/marketing/pet-card";
import { RevealStagger, revealItem } from "@/components/motion/reveal";

export function FeaturedPets({ pets }: { pets: PetCardData[] }) {
  return (
    <section className="grain relative isolate overflow-hidden border-t border-ink/10 bg-cream-50">
      {/* Soft terracotta accent — opposite corner from category-grid's teal */}
      <div
        aria-hidden
        className="pointer-events-none absolute -right-40 -top-32 h-[380px] w-[380px] rounded-full bg-terracotta/[0.08] [mask-image:radial-gradient(closest-side,#000,transparent)]"
      />

      <div className="container relative py-10 md:py-14">
        {/* Header */}
        <div>
          <span className="inline-flex items-center gap-2 font-mono text-[10px] uppercase tracking-[0.22em] text-ink-muted">
            <span className="h-px w-6 bg-terracotta-dark/60" />
            Available now
          </span>
          <h2 className="mt-2.5 max-w-2xl font-display text-3xl leading-[1] tracking-tight sm:text-4xl md:text-5xl">
            Puppies for sale this week.
          </h2>
        </div>

        {/* Grid — staggered reveal as it scrolls into view */}
        <RevealStagger
          as="ul"
          delay={0.08}
          amount={0.2}
          className="mt-8 grid grid-cols-2 gap-3 sm:gap-4 md:grid-cols-4 md:gap-3 lg:gap-4"
        >
          {pets.map((pet) => (
            <motion.li
              key={pet.slug}
              variants={revealItem}
              className="relative"
            >
              <PetCard pet={pet} />
            </motion.li>
          ))}
        </RevealStagger>
      </div>
    </section>
  );
}
