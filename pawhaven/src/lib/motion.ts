import type { Variants, Easing } from "framer-motion";

/**
 * Indexing `Transition["ease"]` broke under framer-motion 11: Transition is a
 * union of per-driver shapes (tween / spring / inertia), and `ease` exists on
 * only one arm. `Easing` is the type actually wanted, and the cubic-bezier
 * tuple has to be a tuple rather than number[] for it to match.
 */
export const easeOutExpo: Easing = [0.16, 1, 0.3, 1];

export const fadeUp: Variants = {
  hidden: { opacity: 0, y: 16 },
  show: {
    opacity: 1,
    y: 0,
    transition: { duration: 0.6, ease: easeOutExpo },
  },
};

export const fadeIn: Variants = {
  hidden: { opacity: 0 },
  show: { opacity: 1, transition: { duration: 0.5, ease: easeOutExpo } },
};

export const stagger = (delay: number = 0.08): Variants => ({
  hidden: {},
  show: {
    transition: {
      staggerChildren: delay,
      delayChildren: 0.05,
    },
  },
});

export const scaleIn: Variants = {
  hidden: { opacity: 0, scale: 0.96 },
  show: {
    opacity: 1,
    scale: 1,
    transition: { duration: 0.4, ease: easeOutExpo },
  },
};
