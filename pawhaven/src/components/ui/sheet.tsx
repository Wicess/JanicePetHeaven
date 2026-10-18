"use client";

import * as React from "react";
import { createPortal } from "react-dom";
import { AnimatePresence, motion } from "framer-motion";
import { X } from "lucide-react";
import { easeOutExpo } from "@/lib/motion";
import { cn } from "@/lib/utils";

type Side = "left" | "right" | "top" | "bottom";

export interface SheetProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  side?: Side;
  children?: React.ReactNode;
  className?: string;
  title?: React.ReactNode;
  description?: React.ReactNode;
  /** Optional sticky footer that stays visible below the scrollable body. */
  footer?: React.ReactNode;
}

const sideStyles: Record<Side, string> = {
  left: "left-0 top-0 h-full w-[min(90vw,24rem)] border-r",
  right: "right-0 top-0 h-full w-[min(90vw,24rem)] border-l",
  top: "left-0 top-0 w-full max-h-[90vh] border-b",
  bottom: "left-0 bottom-0 w-full max-h-[90vh] border-t",
};

/**
 * Offscreen/onscreen positions per side.
 *
 * Typed as a narrow literal shape rather than `object` (too loose — it failed
 * the production build) or `TargetAndTransition` (too wide — the union it
 * produces across initial/animate/exit is large enough that TypeScript gives
 * up with "union type that is too complex to represent"). Only x and y are
 * ever animated here, so saying exactly that keeps the checker cheap.
 */
type SlideTarget = { x?: number | string; y?: number | string };

const sideMotion: Record<Side, { from: SlideTarget; to: SlideTarget }> = {
  left: { from: { x: "-100%" }, to: { x: 0 } },
  right: { from: { x: "100%" }, to: { x: 0 } },
  top: { from: { y: "-100%" }, to: { y: 0 } },
  bottom: { from: { y: "100%" }, to: { y: 0 } },
};

export function Sheet({
  open,
  onOpenChange,
  side = "right",
  children,
  className,
  title,
  description,
  footer,
}: SheetProps) {
  React.useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onOpenChange(false);
    };
    document.addEventListener("keydown", onKey);
    document.body.style.overflow = "hidden";
    return () => {
      document.removeEventListener("keydown", onKey);
      document.body.style.overflow = "";
    };
  }, [open, onOpenChange]);

  /* Portalled to <body>. A `position: fixed` sheet rendered inside an
     ancestor with backdrop-filter, filter or transform is fixed to that
     ancestor instead of the viewport — opened from the adopt page's sticky,
     blurred filter bar, it collapsed into the bar. The mount guard keeps the
     server render free of `document`. */
  const [mounted, setMounted] = React.useState(false);
  React.useEffect(() => setMounted(true), []);

  const m = sideMotion[side];

  if (!mounted) return null;

  return createPortal(
    <AnimatePresence>
      {open ? (
        <div className="fixed inset-0 z-50">
          <motion.div
            className="absolute inset-0 bg-ink/40 backdrop-blur-sm"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
            onClick={() => onOpenChange(false)}
            aria-hidden
          />
          <motion.aside
            role="dialog"
            aria-modal="true"
            initial={m.from}
            animate={m.to}
            exit={m.from}
            transition={{ duration: 0.4, ease: easeOutExpo }}
            className={cn(
              "absolute flex flex-col bg-cream-50 border-ink/10 text-ink shadow-2xl",
              sideStyles[side],
              className,
            )}
          >
            <div className="flex items-start justify-between gap-4 border-b border-ink/10 p-6">
              <div>
                {title ? (
                  <h2 className="font-display text-xl tracking-tight">
                    {title}
                  </h2>
                ) : null}
                {description ? (
                  <p className="mt-1 text-sm text-ink-muted">{description}</p>
                ) : null}
              </div>
              <button
                type="button"
                onClick={() => onOpenChange(false)}
                aria-label="Close"
                className="inline-flex h-8 w-8 items-center justify-center rounded-full text-ink-muted transition hover:bg-ink/5 hover:text-ink"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
            <div className="flex-1 overflow-y-auto overscroll-contain p-6">
              {children}
            </div>
            {footer ? (
              <div className="border-t border-ink/10 bg-cream-50 p-4 pb-[max(1rem,env(safe-area-inset-bottom))]">
                {footer}
              </div>
            ) : null}
          </motion.aside>
        </div>
      ) : null}
    </AnimatePresence>,
    document.body,
  );
}
