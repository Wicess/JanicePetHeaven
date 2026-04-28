"use client";

import * as React from "react";
import Image from "next/image";
import { motion, useScroll, useTransform } from "framer-motion";
import { cn } from "@/lib/utils";

interface Props {
  src: string;
  alt: string;
  className?: string;
  /** How far the image drifts (px). Higher = more parallax. */
  amount?: number;
  sizes?: string;
  priority?: boolean;
}

/**
 * Image that drifts vertically as it scrolls through the viewport.
 * Wrap in a containing element with a fixed aspect ratio.
 */
export function ParallaxImage({
  src,
  alt,
  className,
  amount = 80,
  sizes,
  priority,
}: Props) {
  const ref = React.useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll({
    target: ref,
    offset: ["start end", "end start"],
  });
  const y = useTransform(scrollYProgress, [0, 1], [-amount, amount]);

  return (
    <div
      ref={ref}
      className={cn("relative overflow-hidden bg-cream-200", className)}
    >
      <motion.div
        style={{ y }}
        className="absolute inset-x-0 -top-[10%] -bottom-[10%]"
      >
        <Image
          src={src}
          alt={alt}
          fill
          sizes={sizes ?? "(max-width: 768px) 100vw, 50vw"}
          className="object-cover"
          priority={priority}
        />
      </motion.div>
    </div>
  );
}
