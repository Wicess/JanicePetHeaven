"use client";

import * as React from "react";
import { usePathname } from "next/navigation";
import { Menu, X } from "lucide-react";
import { KENNEL } from "@/lib/kennel";
import { cn } from "@/lib/utils";

/**
 * Mobile chrome: the top bar and the slide-in drawer.
 *
 * This is the only client component in the shell, and it owns exactly one
 * thing — whether the drawer is open. The nav itself is server-rendered and
 * arrives as `children`, so active state is already correct before hydration
 * and the drawer cannot fall out of sync with the desktop rail.
 *
 * The bar is `fixed`, not `sticky`: sticky positioning fails silently inside
 * any ancestor with `overflow` set, and admin pages are exactly the sort of
 * layout that grows one later.
 */
export function AdminDrawer({ children }: { children: React.ReactNode }) {
  const [open, setOpen] = React.useState(false);
  const pathname = usePathname();
  const panelRef = React.useRef<HTMLDivElement>(null);

  // Close on navigation. Tapping a link both navigates and dismisses.
  React.useEffect(() => {
    setOpen(false);
  }, [pathname]);

  // Escape closes; body scroll locks while open.
  React.useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpen(false);
    };
    document.addEventListener("keydown", onKey);
    const previous = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.removeEventListener("keydown", onKey);
      document.body.style.overflow = previous;
    };
  }, [open]);

  return (
    <>
      {/* Top bar — below lg only */}
      <div className="fixed inset-x-0 top-0 z-40 flex h-14 items-center justify-between gap-3 border-b border-white/10 bg-ink px-4 text-white lg:hidden">
        <span className="font-display text-base tracking-tight">
          {KENNEL.name}{" "}
          <span className="text-[10px] uppercase tracking-[0.18em] text-white/40">
            Admin
          </span>
        </span>
        <button
          type="button"
          onClick={() => setOpen(true)}
          aria-label="Open navigation"
          aria-expanded={open}
          aria-controls="admin-drawer"
          className="grid h-10 w-10 place-items-center rounded-xl text-white/70 transition hover:bg-cream-50/10 hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/60"
        >
          <Menu className="h-5 w-5" aria-hidden />
        </button>
      </div>

      {/* Backdrop */}
      {open ? (
        <button
          type="button"
          aria-label="Close navigation"
          onClick={() => setOpen(false)}
          className="fixed inset-0 z-40 bg-ink/50 backdrop-blur-sm lg:hidden"
        />
      ) : null}

      {/* Drawer — the same server-rendered sidebar the desktop rail uses */}
      <div
        id="admin-drawer"
        ref={panelRef}
        role="dialog"
        aria-modal={open || undefined}
        aria-label="Admin navigation"
        aria-hidden={!open}
        className={cn(
          "fixed inset-y-0 left-0 z-50 w-72 transition-transform duration-300 ease-out lg:hidden",
          open ? "translate-x-0" : "-translate-x-full",
        )}
      >
        <div className="relative h-full">
          {children}
          <button
            type="button"
            onClick={() => setOpen(false)}
            aria-label="Close navigation"
            className="absolute right-3 top-4 grid h-9 w-9 place-items-center rounded-xl text-white/60 transition hover:bg-cream-50/10 hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/60"
          >
            <X className="h-4 w-4" aria-hidden />
          </button>
        </div>
      </div>
    </>
  );
}
