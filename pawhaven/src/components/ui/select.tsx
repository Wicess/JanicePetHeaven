import * as React from "react";
import { ChevronDown } from "lucide-react";
import { cn } from "@/lib/utils";

export interface SelectProps
  extends React.SelectHTMLAttributes<HTMLSelectElement> {
  invalid?: boolean;
}

export const Select = React.forwardRef<HTMLSelectElement, SelectProps>(
  function Select({ className, invalid, children, ...props }, ref) {
    return (
      <div className="relative">
        <select
          ref={ref}
          aria-invalid={invalid || undefined}
          className={cn(
            "h-12 w-full appearance-none rounded-2xl border bg-cream-50 pl-4 pr-10 text-base text-ink md:text-sm",
            "transition-[border-color,box-shadow] duration-200",
            "focus:outline-none focus:ring-4",
            invalid
              ? "border-red-400 focus:border-red-500 focus:ring-red-500/15"
              : "border-ink/10 focus:border-ink/40 focus:ring-ink/10",
            "disabled:cursor-not-allowed disabled:opacity-50",
            className,
          )}
          {...props}
        >
          {children}
        </select>
        <ChevronDown
          aria-hidden
          className="pointer-events-none absolute right-3 top-1/2 h-4 w-4 -translate-y-1/2 text-ink-muted"
        />
      </div>
    );
  },
);
