import * as React from "react";
import { cn } from "@/lib/utils";

export interface TextareaProps
  extends React.TextareaHTMLAttributes<HTMLTextAreaElement> {
  invalid?: boolean;
}

export const Textarea = React.forwardRef<HTMLTextAreaElement, TextareaProps>(
  function Textarea({ className, invalid, rows = 4, ...props }, ref) {
    return (
      <textarea
        ref={ref}
        rows={rows}
        aria-invalid={invalid || undefined}
        className={cn(
          "w-full rounded-2xl border bg-cream-50 px-4 py-3 text-base text-ink md:text-sm",
          "placeholder:text-ink-muted/70",
          "transition-[border-color,box-shadow] duration-200",
          "focus:outline-none focus:ring-4",
          invalid
            ? "border-red-400 focus:border-red-500 focus:ring-red-500/15"
            : "border-ink/10 focus:border-ink/40 focus:ring-ink/10",
          "resize-y disabled:cursor-not-allowed disabled:opacity-50",
          className,
        )}
        {...props}
      />
    );
  },
);
