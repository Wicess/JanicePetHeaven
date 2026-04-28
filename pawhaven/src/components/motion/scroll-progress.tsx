"use client";

import { motion, useScroll, useSpring } from "framer-motion";

/**
 * Thin terracotta bar pinned to the top of the viewport, scaling its width
 * as the user scrolls down the page. Gives the page a sense of length.
 */
export function ScrollProgress() {
  const { scrollYProgress } = useScroll();
  const x = useSpring(scrollYProgress, {
    stiffness: 120,
    damping: 24,
    mass: 0.4,
  });

  return (
    <motion.div
      aria-hidden
      className="pointer-events-none fixed inset-x-0 top-0 z-50 h-0.5 origin-left bg-terracotta"
      style={{ scaleX: x }}
    />
  );
}
