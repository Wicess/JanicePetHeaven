"use client";

import * as React from "react";
import { animate, useInView } from "framer-motion";

interface Props {
  to: number;
  /** Optional starting value (default 0). */
  from?: number;
  /** Animation duration in seconds. */
  duration?: number;
  /** Format the number (e.g. with locale or commas). */
  format?: (n: number) => string;
  /** Prefix shown before the number (e.g. "$"). */
  prefix?: string;
  /** Suffix (e.g. "%", "+"). */
  suffix?: string;
  className?: string;
}

/**
 * Counts up to `to` once it scrolls into view. Hits the final value if the
 * user prefers reduced motion, with no animation.
 */
export function CountUp({
  to,
  from = 0,
  duration = 1.6,
  format = (n) => Math.round(n).toLocaleString("en-US"),
  prefix,
  suffix,
  className,
}: Props) {
  const ref = React.useRef<HTMLSpanElement>(null);
  const inView = useInView(ref, { once: true, amount: 0.5 });
  const [value, setValue] = React.useState(from);

  React.useEffect(() => {
    if (!inView) return;
    if (
      typeof window !== "undefined" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches
    ) {
      setValue(to);
      return;
    }
    const controls = animate(from, to, {
      duration,
      ease: [0.16, 1, 0.3, 1],
      onUpdate: (v) => setValue(v),
    });
    return () => controls.stop();
  }, [inView, from, to, duration]);

  return (
    <span ref={ref} className={className}>
      {prefix}
      {format(value)}
      {suffix}
    </span>
  );
}
