import * as React from "react";
import { ChevronDown } from "lucide-react";
import { cn } from "@/lib/utils";

/**
 * A collapsed section on the puppy page.
 *
 * Native `<details>` on purpose: no JavaScript, works before hydration, and
 * the browser handles the keyboard and screen-reader semantics for free.
 *
 * The page used to stack four full-bleed bands — verification, reserving,
 * health record, breed reality check — each with `py-24` and a `text-6xl`
 * heading, so a visitor scrolled past roughly four screens of supporting
 * evidence before reaching anything else. The evidence is the point of this
 * business and is not being removed; it is just no longer shouting all at
 * once. One click, still on the page, no navigation.
 */
export function DetailDisclosure({
  title,
  summary,
  defaultOpen = false,
  children,
  className,
}: {
  title: string;
  /** One line shown next to the title while collapsed. */
  summary?: string;
  defaultOpen?: boolean;
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <details
      open={defaultOpen}
      className={cn(
        "group border-b border-ink/10 last:border-b-0",
        className,
      )}
    >
      <summary
        className={cn(
          "flex cursor-pointer list-none items-center justify-between gap-4 py-5",
          "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ink/30",
          "[&::-webkit-details-marker]:hidden",
        )}
      >
        <span className="min-w-0">
          <span className="font-display text-lg tracking-tight md:text-xl">
            {title}
          </span>
          {summary ? (
            <span className="mt-0.5 block text-sm text-ink-muted">
              {summary}
            </span>
          ) : null}
        </span>
        <ChevronDown
          aria-hidden
          className="h-4 w-4 flex-shrink-0 text-ink-muted transition-transform duration-200 group-open:rotate-180"
        />
      </summary>
      <div className="pb-8">{children}</div>
    </details>
  );
}
