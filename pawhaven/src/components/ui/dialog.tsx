"use client";

import * as React from "react";
import { X } from "lucide-react";
import { cn } from "@/lib/utils";

export interface DialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  children: React.ReactNode;
  className?: string;
  title?: React.ReactNode;
  description?: React.ReactNode;
}

export function Dialog({
  open,
  onOpenChange,
  children,
  className,
  title,
  description,
}: DialogProps) {
  const ref = React.useRef<HTMLDialogElement>(null);

  React.useEffect(() => {
    const el = ref.current;
    if (!el) return;
    if (open && !el.open) {
      el.showModal();
      document.body.style.overflow = "hidden";
    } else if (!open && el.open) {
      el.close();
      document.body.style.overflow = "";
    }
    return () => {
      document.body.style.overflow = "";
    };
  }, [open]);

  return (
    <dialog
      ref={ref}
      onClose={() => onOpenChange(false)}
      onClick={(e) => {
        if (e.target === ref.current) onOpenChange(false);
      }}
      className={cn(
        "m-auto rounded-3xl border border-ink/10 bg-cream-50 p-0 text-ink shadow-2xl",
        "backdrop:bg-ink/40 backdrop:backdrop-blur-sm",
        "w-[min(92vw,32rem)] max-h-[90vh]",
        "open:animate-in open:fade-in-0 open:zoom-in-95",
        className,
      )}
    >
      <div className="relative flex flex-col gap-2 p-6 md:p-8">
        <button
          type="button"
          onClick={() => onOpenChange(false)}
          aria-label="Close"
          className="absolute right-4 top-4 inline-flex h-8 w-8 items-center justify-center rounded-full text-ink-muted transition hover:bg-ink/5 hover:text-ink"
        >
          <X className="h-4 w-4" />
        </button>
        {title ? (
          <h2 className="font-display text-2xl tracking-tight text-ink">
            {title}
          </h2>
        ) : null}
        {description ? (
          <p className="text-sm text-ink-muted">{description}</p>
        ) : null}
        <div className={cn(title || description ? "mt-4" : "")}>{children}</div>
      </div>
    </dialog>
  );
}
