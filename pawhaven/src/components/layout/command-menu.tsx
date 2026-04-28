"use client";

import * as React from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Search, ArrowRight } from "lucide-react";
import { Dialog } from "@/components/ui/dialog";
import { commandSuggestions } from "@/lib/nav";
import { cn } from "@/lib/utils";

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

  const filtered = React.useMemo(() => {
    const term = q.trim().toLowerCase();
    if (!term) return commandSuggestions;
    return commandSuggestions.filter((i) =>
      i.label.toLowerCase().includes(term),
    );
  }, [q]);

  React.useEffect(() => {
    if (open) {
      setQ("");
      setActive(0);
      const id = window.setTimeout(() => inputRef.current?.focus(), 80);
      return () => window.clearTimeout(id);
    }
  }, [open]);

  React.useEffect(() => {
    setActive(0);
  }, [q]);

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

  return (
    <Dialog open={open} onOpenChange={onOpenChange} className="!max-w-xl">
      <div className="-m-6 md:-m-8">
        <div className="flex items-center gap-3 border-b border-ink/10 px-5 py-4">
          <Search className="h-4 w-4 text-ink-muted" aria-hidden />
          <input
            ref={inputRef}
            value={q}
            onChange={(e) => setQ(e.target.value)}
            onKeyDown={onKeyDown}
            placeholder="Search dogs, articles, products…"
            className="flex-1 bg-transparent text-base text-ink outline-none placeholder:text-ink-muted/70"
            aria-label="Search"
          />
          <kbd className="hidden rounded-md border border-ink/10 bg-cream-100 px-1.5 py-0.5 font-mono text-[10px] text-ink-muted sm:inline-block">
            Esc
          </kbd>
        </div>
        <div className="max-h-80 overflow-y-auto p-2">
          {filtered.length === 0 ? (
            <p className="px-4 py-10 text-center text-sm text-ink-muted">
              No results for &ldquo;{q}&rdquo;.
            </p>
          ) : (
            <ul role="listbox">
              {filtered.map((item, i) => {
                const isActive = i === active;
                return (
                  <li key={item.href} role="option" aria-selected={isActive}>
                    <Link
                      href={item.href}
                      onMouseEnter={() => setActive(i)}
                      onClick={() => onOpenChange(false)}
                      className={cn(
                        "flex items-center justify-between gap-3 rounded-xl px-3 py-2.5 text-sm",
                        isActive
                          ? "bg-ink text-cream-50"
                          : "text-ink hover:bg-ink/5",
                      )}
                    >
                      <span>{item.label}</span>
                      <ArrowRight
                        className={cn(
                          "h-4 w-4",
                          isActive ? "opacity-100" : "opacity-40",
                        )}
                      />
                    </Link>
                  </li>
                );
              })}
            </ul>
          )}
        </div>
        <div className="border-t border-ink/10 px-5 py-3 text-xs text-ink-muted">
          <span className="font-mono">↑ ↓</span> navigate
          <span className="mx-3 font-mono">↵</span> open
        </div>
      </div>
    </Dialog>
  );
}
