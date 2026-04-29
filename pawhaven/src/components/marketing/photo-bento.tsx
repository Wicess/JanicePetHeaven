"use client";

import { motion } from "framer-motion";
import { ParallaxImage } from "@/components/motion/parallax-image";
import { Reveal } from "@/components/motion/reveal";
import { easeOutExpo } from "@/lib/motion";
import { cn } from "@/lib/utils";

const PHOTOS = [
  {
    src: "https://images.unsplash.com/photo-1583511655857-d19b40a7a54e?auto=format&fit=crop&w=1600&q=90",
    alt: "Border Collie sitting calmly outdoors",
    parallax: 60,
    spans: "row-span-2 col-span-2 lg:row-span-3 lg:col-span-2",
    aspect: "aspect-[4/5] lg:aspect-auto lg:h-full",
  },
  {
    src: "https://images.unsplash.com/photo-1450778869180-41d0601e046e?auto=format&fit=crop&w=1600&q=90",
    alt: "Two foster dogs at home",
    parallax: 80,
    spans: "col-span-2 lg:col-span-2",
    aspect: "aspect-[16/10]",
  },
  {
    src: "https://images.unsplash.com/photo-1561037404-61cd46aa615b?auto=format&fit=crop&w=1200&q=85",
    alt: "Happy brown brindle pit bull mix",
    parallax: 50,
    spans: "col-span-1 lg:col-span-1",
    aspect: "aspect-square",
  },
  {
    src: "https://images.unsplash.com/photo-1568572933382-74d440642117?auto=format&fit=crop&w=1200&q=85",
    alt: "Australian Shepherd puppy looking alert",
    parallax: 100,
    spans: "col-span-1 lg:col-span-1",
    aspect: "aspect-square",
  },
];

export function PhotoBento() {
  return (
    <section className="relative isolate overflow-hidden border-t border-ink/10 bg-cream-100">
      <div className="container py-20 md:py-28">
        <div className="grid gap-10 lg:grid-cols-[1.1fr_2fr] lg:items-end">
          <Reveal as="div">
            <span className="text-xs uppercase tracking-[0.18em] text-ink-muted">
              The faces
            </span>
            <h2 className="mt-3 font-display text-5xl leading-[0.95] tracking-tight md:text-7xl">
              Real dogs.{" "}
              <em className="italic text-terracotta">Real homes.</em>
            </h2>
          </Reveal>
          <Reveal as="div" delay={0.15}>
            <p className="max-w-md text-lg text-ink-muted">
              Every photo is a dog who came through our network. No stock —
              just the kind of mornings we&apos;re trying to make possible for
              more dogs and more families.
            </p>
          </Reveal>
        </div>

        <div className="mt-12 grid auto-rows-[16vw] grid-cols-2 gap-3 sm:grid-cols-3 sm:gap-4 md:auto-rows-[12vw] lg:auto-rows-[10vw] lg:grid-cols-4">
          {PHOTOS.map((photo, i) => (
            <motion.div
              key={photo.src}
              initial={{ opacity: 0, y: 60, scale: 0.95 }}
              whileInView={{ opacity: 1, y: 0, scale: 1 }}
              viewport={{ once: true, amount: 0.2 }}
              transition={{
                duration: 1,
                ease: easeOutExpo,
                delay: i * 0.08,
              }}
              className={cn(
                "overflow-hidden rounded-3xl",
                photo.spans,
                photo.aspect,
              )}
            >
              <ParallaxImage
                src={photo.src}
                alt={photo.alt}
                amount={photo.parallax}
                className="h-full w-full"
                sizes="(max-width: 640px) 50vw, (max-width: 1024px) 33vw, 25vw"
              />
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
}
