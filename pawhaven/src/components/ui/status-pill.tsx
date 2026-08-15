import * as React from "react";
import { cn } from "@/lib/utils";

/**
 * Semantic status pill.
 *
 * Written for P12 but deliberately placed in the shared UI folder rather than
 * in `components/admin/` — P3 (design system) should adopt this map as the one
 * status vocabulary for the whole panel instead of introducing a second one.
 *
 * The tones map onto the site's own palette rather than the generic
 * emerald/amber/rose set, so an admin badge and a marketing badge cannot drift
 * apart. `Badge` already covers decorative labels; this is specifically for
 * machine state, which is why it always takes a tone rather than a colour.
 */
export type StatusTone =
  | "neutral"
  | "pending"
  | "progress"
  | "success"
  | "danger";

const tones: Record<StatusTone, string> = {
  neutral: "bg-cream-200 text-ink-muted ring-1 ring-inset ring-ink/10",
  pending: "bg-amber-100 text-amber-900 ring-1 ring-inset ring-amber-300/60",
  progress: "bg-teal-soft text-teal-dark ring-1 ring-inset ring-teal/25",
  success: "bg-sage/30 text-sage-dark ring-1 ring-inset ring-sage-dark/25",
  danger:
    "bg-terracotta/15 text-terracotta-dark ring-1 ring-inset ring-terracotta/30",
};

const dots: Record<StatusTone, string> = {
  neutral: "bg-ink-muted",
  pending: "bg-amber-600",
  progress: "bg-teal",
  success: "bg-sage-dark",
  danger: "bg-terracotta-dark",
};

export interface StatusPillProps
  extends React.HTMLAttributes<HTMLSpanElement> {
  tone: StatusTone;
  /** Human label. Never pass a raw enum value. */
  children: React.ReactNode;
  showDot?: boolean;
}

export function StatusPill({
  tone,
  children,
  showDot = true,
  className,
  ...props
}: StatusPillProps) {
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-medium",
        tones[tone],
        className,
      )}
      {...props}
    >
      {showDot ? (
        <span
          aria-hidden
          className={cn("h-1.5 w-1.5 rounded-full", dots[tone])}
        />
      ) : null}
      {children}
    </span>
  );
}
