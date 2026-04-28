import * as React from "react";
import { cn } from "@/lib/utils";

export interface LabelProps extends React.LabelHTMLAttributes<HTMLLabelElement> {
  required?: boolean;
}

export const Label = React.forwardRef<HTMLLabelElement, LabelProps>(
  function Label({ className, children, required, ...props }, ref) {
    return (
      <label
        ref={ref}
        className={cn(
          "text-xs font-medium uppercase tracking-[0.14em] text-ink-muted",
          className,
        )}
        {...props}
      >
        {children}
        {required ? <span className="ml-1 text-terracotta">*</span> : null}
      </label>
    );
  },
);

export function FieldError({ children }: { children?: React.ReactNode }) {
  if (!children) return null;
  return (
    <p className="mt-1 text-xs text-red-600" role="alert">
      {children}
    </p>
  );
}

export function FieldHint({ children }: { children?: React.ReactNode }) {
  if (!children) return null;
  return <p className="mt-1 text-xs text-ink-muted">{children}</p>;
}
