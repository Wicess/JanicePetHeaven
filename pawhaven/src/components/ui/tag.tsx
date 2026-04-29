"use client";

import * as React from "react";
import { X } from "lucide-react";
import { cn } from "@/lib/utils";

export interface TagProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  active?: boolean;
  removable?: boolean;
  onRemove?: () => void;
}

export const Tag = React.forwardRef<HTMLButtonElement, TagProps>(function Tag(
  { className, children, active, removable, onRemove, ...props },
  ref,
) {
  return (
    <button
      ref={ref}
      type="button"
      aria-pressed={active}
      className={cn(
        "inline-flex min-h-[2.25rem] items-center gap-1.5 rounded-full border px-4 py-2 text-sm font-medium md:min-h-0 md:px-3.5 md:py-1.5 md:text-xs",
        "transition-[background-color,border-color,color] duration-200",
        "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ink focus-visible:ring-offset-2 focus-visible:ring-offset-cream-100",
        active
          ? "border-ink bg-ink text-cream-50"
          : "border-ink/15 bg-cream-50 text-ink hover:border-ink/40",
        className,
      )}
      {...props}
    >
      {children}
      {removable ? (
        <span
          role="button"
          tabIndex={0}
          aria-label="Remove"
          onClick={(e) => {
            e.stopPropagation();
            onRemove?.();
          }}
          onKeyDown={(e) => {
            if (e.key === "Enter" || e.key === " ") {
              e.preventDefault();
              e.stopPropagation();
              onRemove?.();
            }
          }}
          className="-mr-1 rounded-full p-0.5 hover:bg-current/10"
        >
          <X className="h-3 w-3" />
        </span>
      ) : null}
    </button>
  );
});
