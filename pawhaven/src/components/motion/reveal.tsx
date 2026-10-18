"use client";

import { motion, type Variants } from "framer-motion";
import * as React from "react";
import { easeOutExpo } from "@/lib/motion";

interface Props {
  as?: keyof React.JSX.IntrinsicElements;
  delay?: number;
  y?: number;
  className?: string;
  children: React.ReactNode;
  once?: boolean;
  amount?: number;
}

/**
 * Slides + fades children in when they enter the viewport. The default is a
 * tiny lift (24px) with a deep, expo ease. One of these wraps every section
 * heading and major block.
 */
export function Reveal({
  as = "div",
  delay = 0,
  y = 24,
  className,
  children,
  once = true,
  amount = 0.2,
}: Props) {
  const variants: Variants = {
    hidden: { opacity: 0, y },
    show: {
      opacity: 1,
      y: 0,
      transition: { duration: 0.9, ease: easeOutExpo, delay },
    },
  };

  const Component = motion[as as "div"];

  return (
    <Component
      initial="hidden"
      whileInView="show"
      viewport={{ once, amount }}
      variants={variants}
      className={className}
    >
      {children}
    </Component>
  );
}

/**
 * Stagger-children container. Drop <Reveal> or <motion.li> inside.
 */
export function RevealStagger({
  delay = 0.05,
  children,
  className,
  amount = 0.2,
  once = true,
  as = "div",
}: {
  delay?: number;
  children: React.ReactNode;
  className?: string;
  amount?: number;
  once?: boolean;
  /** "ul" when the children are <motion.li> — a div parent leaves them as stray bullets. */
  as?: "div" | "ul";
}) {
  const Tag = as === "ul" ? motion.ul : motion.div;
  return (
    <Tag
      initial="hidden"
      whileInView="show"
      viewport={{ once, amount }}
      variants={{
        hidden: {},
        show: { transition: { staggerChildren: delay, delayChildren: 0.05 } },
      }}
      className={className}
    >
      {children}
    </Tag>
  );
}

export const revealItem: Variants = {
  hidden: { opacity: 0, y: 32 },
  show: {
    opacity: 1,
    y: 0,
    transition: { duration: 0.8, ease: easeOutExpo },
  },
};
