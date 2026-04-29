import * as React from "react";
import { cn } from "@/lib/utils";

export interface InputProps
  extends React.InputHTMLAttributes<HTMLInputElement> {
  invalid?: boolean;
}

export const Input = React.forwardRef<HTMLInputElement, InputProps>(
  function Input({ className, invalid, type = "text", ...props }, ref) {
    return (
      <input
        ref={ref}
        type={type}
        aria-invalid={invalid || undefined}
        className={cn(
          "h-12 w-full rounded-2xl border bg-cream-50 px-4 text-base text-ink md:text-sm",
          "placeholder:text-ink-muted/70",
          "transition-[border-color,box-shadow] duration-200",
          "focus:outline-none focus:ring-4",
          invalid
            ? "border-red-400 focus:border-red-500 focus:ring-red-500/15"
            : "border-ink/10 focus:border-ink/40 focus:ring-ink/10",
          "disabled:cursor-not-allowed disabled:opacity-50",
          className,
        )}
        {...props}
      />
    );
  },
);
