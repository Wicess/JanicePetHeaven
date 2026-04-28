"use client";

import * as React from "react";
import { cn } from "@/lib/utils";

interface Props {
  items: React.ReactNode[];
  /** Seconds to complete one loop. */
  duration?: number;
  /** "left" → text scrolls leftward (default). */
  direction?: "left" | "right";
  className?: string;
  itemClassName?: string;
  separator?: React.ReactNode;
}

/**
 * Pure-CSS infinite marquee. The track is duplicated so the loop is seamless;
 * we move the whole track by 50% (one copy worth) and reset.
 */
export function Marquee({
  items,
  duration = 40,
  direction = "left",
  className,
  itemClassName,
  separator,
}: Props) {
  const animationName =
    direction === "left" ? "pawhaven-marquee-left" : "pawhaven-marquee-right";

  return (
    <div
      className={cn(
        "group flex w-full overflow-hidden",
        "[mask-image:linear-gradient(to_right,transparent,black_8%,black_92%,transparent)]",
        className,
      )}
    >
      <style jsx>{`
        @keyframes pawhaven-marquee-left {
          from {
            transform: translateX(0);
          }
          to {
            transform: translateX(-50%);
          }
        }
        @keyframes pawhaven-marquee-right {
          from {
            transform: translateX(-50%);
          }
          to {
            transform: translateX(0);
          }
        }
      `}</style>
      <div
        className="flex flex-shrink-0 will-change-transform group-hover:[animation-play-state:paused]"
        style={{
          animation: `${animationName} ${duration}s linear infinite`,
        }}
      >
        {[...items, ...items].map((item, i) => (
          <div
            key={i}
            className={cn(
              "flex flex-shrink-0 items-center px-6",
              itemClassName,
            )}
          >
            {item}
            {separator ? (
              <span className="ml-6" aria-hidden>
                {separator}
              </span>
            ) : null}
          </div>
        ))}
      </div>
    </div>
  );
}
