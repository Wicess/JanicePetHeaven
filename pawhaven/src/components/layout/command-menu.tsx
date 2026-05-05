"use client";

import * as React from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { AnimatePresence, motion } from "framer-motion";
import {
  ArrowRight,
  Calendar,
  CornerDownLeft,
  FileText,
  Heart,
  HeartHandshake,
  HelpCircle,
  Home,
  Mail,
  PawPrint,
  PenSquare,
  Search,
  ShoppingBag,
  Sparkles,
  Users,
  X,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { easeOutExpo } from "@/lib/motion";

type IconType = React.ComponentType<{ className?: string }>;

interface CommandItem {
  label: string;
  href: string;
  description?: string;
  group: "Adopt" | "Shop" | "Engage" | "Resources";
  Icon: IconType;
  keywords?: string;
}

const COMMANDS: CommandItem[] = [
  {
    label: "Find a dog",
    href: "/adopt",
    description: "Browse every dog ready for a new home",
    group: "Adopt",
    Icon: PawPrint,
    keywords: "browse pets dogs available",
  },
  {
    label: "Apply to adopt",
    href: "/apply",
    description: "Multi-step application with autosave",
    group: "Adopt",
    Icon: FileText,
    keywords: "application form",
  },
  {
    label: "Adoption process",
    href: "/adoption-process",
    description: "Eight steps from first click to first day home",
    group: "Adopt",
    Icon: Calendar,
    keywords: "how it works steps",
  },
  {
    label: "Foster a dog",
    href: "/foster",
    description: "Open your home for a few weeks at a time",
    group: "Adopt",
    Icon: HeartHandshake,
    keywords: "foster temporary",
  },
  {
    label: "Volunteer",
    href: "/volunteer",
    description: "Walking, transport, photography, events",
    group: "Engage",
    Icon: Users,
    keywords: "help volunteer",
  },
  {
    label: "Donate",
    href: "/donate",
    description: "Fund vet care for the next dog in line",
    group: "Engage",
    Icon: Heart,
    keywords: "give support contribution",
  },
  {
    label: "Shop the collection",
    href: "/shop",
    description: "Curated supplies — every purchase funds care",
    group: "Shop",
    Icon: ShoppingBag,
    keywords: "store products",
  },
  {
    label: "Stories",
    href: "/blog",
    description: "Adoption stories, training notes, rescue updates",
    group: "Resources",
    Icon: Sparkles,
    keywords: "blog journal articles",
  },
  {
    label: "FAQ",
    href: "/faq",
    description: "Quick answers to the most common questions",
    group: "Resources",
    Icon: HelpCircle,
    keywords: "questions help",
  },
  {
    label: "Contact",
    href: "/contact",
    description: "Talk to a real person — replies in 2 business days",
    group: "Engage",
    Icon: Mail,
    keywords: "email phone reach out",
  },
  {
    label: "About AdoptSphere",
    href: "/about",
    description: "Why we exist and the standards behind every adoption",
    group: "Resources",
    Icon: Home,
    keywords: "about company mission",
  },
  {
    label: "Pitch a story",
    href: "/contact?subject=Story+pitch",
    description: "Submit an idea for the journal",
    group: "Resources",
    Icon: PenSquare,
    keywords: "write submit pitch",
  },
];

const GROUP_ORDER: CommandItem["group"][] = [
  "Adopt",
  "Shop",
  "Engage",
  "Resources",
];

export function CommandMenu({
  open,
  onOpenChange,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}) {
  const [q, setQ] = React.useState("");
  const [active, setActive] = React.useState(0);
  const router = useRouter();
  const inputRef = React.useRef<HTMLInputElement>(null);

  // Filter
  const filtered = React.useMemo(() => {
    const term = q.trim().toLowerCase();
    if (!term) return COMMANDS;
    return COMMANDS.filter((i) =>
      `${i.label} ${i.description ?? ""} ${i.keywords ?? ""}`
        .toLowerCase()
        .includes(term),
    );
  }, [q]);

  // Group filtered into sections, preserving group order
  const grouped = React.useMemo(() => {
    const map = new Map<CommandItem["group"], CommandItem[]>();
    for (const item of filtered) {
      const arr = map.get(item.group) ?? [];
      arr.push(item);
      map.set(item.group, arr);
    }
    return GROUP_ORDER.map((g) => ({ group: g, items: map.get(g) ?? [] }))
      .filter((s) => s.items.length > 0);
  }, [filtered]);

  // Reset on open + autofocus
  React.useEffect(() => {
    if (open) {
      setQ("");
      setActive(0);
      // Defer focus until after open animation
      const id = window.setTimeout(() => inputRef.current?.focus(), 80);
      return () => window.clearTimeout(id);
    }
  }, [open]);

  React.useEffect(() => {
    setActive(0);
  }, [q]);

  // Body scroll lock + Escape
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

  const onKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === "ArrowDown") {
      e.preventDefault();
      setActive((i) => Math.min(i + 1, filtered.length - 1));
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      setActive((i) => Math.max(i - 1, 0));
    } else if (e.key === "Enter") {
      e.preventDefault();
      const target = filtered[active];
      if (target) {
        onOpenChange(false);
        router.push(target.href);
      }
    }
  };

  // Map filtered index → group/item position so we can highlight the right row
  let runningIndex = 0;

  return (
    <AnimatePresence>
      {open ? (
        <div
          className="fixed inset-0 z-50 flex items-start justify-center px-4 pt-[8vh] sm:pt-[12vh]"
          role="dialog"
          aria-modal="true"
          aria-label="Search"
        >
          {/* Backdrop */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.18, ease: easeOutExpo }}
            onClick={() => onOpenChange(false)}
            className="absolute inset-0 bg-ink/45 backdrop-blur-md"
            aria-hidden
          />

          {/* Panel */}
          <motion.div
            initial={{ opacity: 0, y: -8, scale: 0.97 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -8, scale: 0.97 }}
            transition={{ duration: 0.22, ease: easeOutExpo }}
            className="relative flex max-h-[80vh] w-full max-w-2xl flex-col overflow-hidden rounded-2xl border border-ink/10 bg-cream-50 shadow-[0_50px_100px_-30px_rgba(17,17,15,0.4)]"
          >
            {/* Search input row */}
            <div className="flex items-center gap-3 border-b border-ink/10 px-4 py-3.5 sm:px-5">
              <Search className="h-4 w-4 shrink-0 text-ink-muted" aria-hidden />
              <input
                ref={inputRef}
                value={q}
                onChange={(e) => setQ(e.target.value)}
                onKeyDown={onKeyDown}
                placeholder="Search dogs, articles, products…"
                className="flex-1 bg-transparent text-base text-ink outline-none placeholder:text-ink-muted/50 sm:text-[15px]"
                aria-label="Search"
              />
              {q ? (
                <button
                  type="button"
                  onClick={() => {
                    setQ("");
                    inputRef.current?.focus();
                  }}
                  aria-label="Clear search"
                  className="grid h-7 w-7 place-items-center rounded-full text-ink-muted transition hover:bg-ink/5 hover:text-ink"
                >
                  <X className="h-3.5 w-3.5" />
                </button>
              ) : null}
              <kbd className="hidden rounded-md border border-ink/10 bg-cream-100 px-1.5 py-0.5 font-mono text-[10px] text-ink-muted sm:inline-block">
                Esc
              </kbd>
            </div>

            {/* Results */}
            <div className="flex-1 overflow-y-auto overscroll-contain p-2 sm:p-3">
              {filtered.length === 0 ? (
                <div className="flex flex-col items-center gap-3 py-16 text-center">
                  <span className="grid h-12 w-12 place-items-center rounded-full bg-ink/5 text-ink-muted">
                    <Search className="h-5 w-5" />
                  </span>
                  <div>
                    <p className="text-sm font-medium text-ink">
                      No matches for &ldquo;{q}&rdquo;
                    </p>
                    <p className="mt-1 text-xs text-ink-muted">
                      Try &ldquo;adopt&rdquo;, &ldquo;foster&rdquo;, or
                      &ldquo;donate&rdquo;.
                    </p>
                  </div>
                </div>
              ) : (
                <div className="flex flex-col gap-3">
                  {grouped.map(({ group, items }) => (
                    <section key={group}>
                      <p className="px-3 pb-1.5 pt-2 font-mono text-[10px] uppercase tracking-[0.22em] text-ink-muted">
                        {group}
                      </p>
                      <ul role="listbox" aria-label={group}>
                        {items.map((item) => {
                          const i = runningIndex;
                          runningIndex += 1;
                          const isActive = i === active;
                          return (
                            <li key={item.href} role="option" aria-selected={isActive}>
                              <Link
                                href={item.href}
                                onMouseEnter={() => setActive(i)}
                                onClick={() => onOpenChange(false)}
                                className="relative block"
                              >
                                {isActive ? (
                                  <motion.span
                                    layoutId="cmd-active"
                                    transition={{
                                      type: "spring",
                                      stiffness: 600,
                                      damping: 45,
                                    }}
                                    className="absolute inset-0 rounded-xl bg-ink"
                                    aria-hidden
                                  />
                                ) : null}

                                <div
                                  className={cn(
                                    "relative flex items-center gap-3 rounded-xl px-3 py-2.5 transition-colors",
                                    isActive ? "text-cream-50" : "text-ink",
                                  )}
                                >
                                  <span
                                    className={cn(
                                      "grid h-8 w-8 shrink-0 place-items-center rounded-lg transition-colors",
                                      isActive
                                        ? "bg-cream-50/15 text-cream-50"
                                        : "bg-ink/5 text-ink-muted",
                                    )}
                                  >
                                    <item.Icon className="h-4 w-4" />
                                  </span>
                                  <div className="min-w-0 flex-1">
                                    <p className="truncate text-sm font-medium">
                                      {item.label}
                                    </p>
                                    {item.description ? (
                                      <p
                                        className={cn(
                                          "truncate text-xs",
                                          isActive
                                            ? "text-cream-50/80"
                                            : "text-ink-muted",
                                        )}
                                      >
                                        {item.description}
                                      </p>
                                    ) : null}
                                  </div>
                                  <span
                                    className={cn(
                                      "shrink-0 transition-opacity",
                                      isActive ? "opacity-100" : "opacity-0",
                                    )}
                                  >
                                    <CornerDownLeft className="h-3.5 w-3.5" />
                                  </span>
                                  <ArrowRight
                                    className={cn(
                                      "h-4 w-4 shrink-0 transition-opacity",
                                      isActive ? "opacity-0" : "opacity-30",
                                    )}
                                  />
                                </div>
                              </Link>
                            </li>
                          );
                        })}
                      </ul>
                    </section>
                  ))}
                </div>
              )}
            </div>

            {/* Footer hint bar */}
            <div className="hidden items-center justify-between border-t border-ink/10 bg-cream-100/50 px-4 py-2.5 text-[11px] text-ink-muted sm:flex">
              <div className="flex items-center gap-4">
                <span className="inline-flex items-center gap-1.5">
                  <Kbd>↑</Kbd>
                  <Kbd>↓</Kbd>
                  Navigate
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <Kbd>
                    <CornerDownLeft className="h-3 w-3" />
                  </Kbd>
                  Open
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <Kbd>Esc</Kbd>
                  Close
                </span>
              </div>
              <span>
                {filtered.length} {filtered.length === 1 ? "result" : "results"}
              </span>
            </div>
          </motion.div>
        </div>
      ) : null}
    </AnimatePresence>
  );
}

function Kbd({ children }: { children: React.ReactNode }) {
  return (
    <kbd className="inline-flex h-5 min-w-5 items-center justify-center rounded-md border border-ink/10 bg-cream-50 px-1 font-mono text-[10px] text-ink shadow-[0_1px_0_rgba(17,17,15,0.05)]">
      {children}
    </kbd>
  );
}
