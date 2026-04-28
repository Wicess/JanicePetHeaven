"use client";

import { motion } from "framer-motion";
import * as React from "react";
import { easeOutExpo } from "@/lib/motion";
import { cn } from "@/lib/utils";

interface Props {
  text: string;
  className?: string;
  delay?: number;
  stagger?: number;
  once?: boolean;
  /** Wrap the result in this tag (default: span). */
  as?: "h1" | "h2" | "h3" | "p" | "span" | "div";
}

/**
 * Splits a string into words and animates each one fading + sliding up.
 * Each word lives in its own inline-block span with overflow: hidden so the
 * underline / ascenders look clean.
 */
export function WordReveal({
  text,
  className,
  delay = 0,
  stagger = 0.06,
  once = true,
  as = "span",
}: Props) {
  const words = React.useMemo(() => text.split(/(\s+)/), [text]);
  const Component = motion[as] as typeof motion.span;

  return (
    <Component
      className={cn("inline-block align-baseline", className)}
      initial="hidden"
      whileInView="show"
      viewport={{ once, amount: 0.35 }}
      variants={{
        hidden: {},
        show: {
          transition: { staggerChildren: stagger, delayChildren: delay },
        },
      }}
      aria-label={text}
    >
      {words.map((word, i) => {
        if (/^\s+$/.test(word)) {
          return (
            <span key={`s-${i}`} aria-hidden>
              {word}
            </span>
          );
        }
        return (
          <span
            key={`w-${i}`}
            aria-hidden
            className="inline-block overflow-hidden align-bottom"
          >
            <motion.span
              className="inline-block"
              variants={{
                hidden: { y: "120%", opacity: 0 },
                show: {
                  y: "0%",
                  opacity: 1,
                  transition: { duration: 0.9, ease: easeOutExpo },
                },
              }}
            >
              {word}
            </motion.span>
          </span>
        );
      })}
    </Component>
  );
}
