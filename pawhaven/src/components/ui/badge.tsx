import * as React from "react";
import { cn } from "@/lib/utils";

type BadgeVariant =
  | "default"
  | "terracotta"
  | "sage"
  | "outline"
  | "muted"
  | "warning";

const variants: Record<BadgeVariant, string> = {
  default: "bg-ink text-cream-50",
  terracotta: "bg-terracotta/15 text-terracotta-dark",
  sage: "bg-sage/30 text-sage-dark",
  outline: "border border-ink/15 text-ink",
  muted: "bg-cream-200 text-ink-muted",
  warning: "bg-amber-100 text-amber-800",
};

export interface BadgeProps extends React.HTMLAttributes<HTMLSpanElement> {
  variant?: BadgeVariant;
}

export function Badge({
  className,
  variant = "default",
  ...props
}: BadgeProps) {
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1.5 rounded-full px-2.5 py-0.5 text-xs font-medium",
        variants[variant],
        className,
      )}
      {...props}
    />
  );
}
