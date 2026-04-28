"use client";

import * as React from "react";
import Link from "next/link";
import { ChevronDown, Heart } from "lucide-react";
import { Sheet } from "@/components/ui/sheet";
import { Button } from "@/components/ui/button";
import { primaryNav } from "@/lib/nav";
import { cn } from "@/lib/utils";

export function MobileNav({
  open,
  onOpenChange,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}) {
  const [expanded, setExpanded] = React.useState<string | null>(
    primaryNav[0]?.label ?? null,
  );

  return (
    <Sheet open={open} onOpenChange={onOpenChange} side="right" title="Menu">
      <nav aria-label="Mobile primary">
        <ul className="flex flex-col gap-2">
          {primaryNav.map((group) => {
            const isOpen = expanded === group.label;
            return (
              <li
                key={group.label}
                className="overflow-hidden rounded-2xl border border-ink/10 bg-cream-50"
              >
                <button
                  type="button"
                  onClick={() =>
                    setExpanded((curr) =>
                      curr === group.label ? null : group.label,
                    )
                  }
                  aria-expanded={isOpen}
                  className="flex w-full items-center justify-between px-5 py-4 text-left"
                >
                  <span className="font-display text-lg tracking-tight">
                    {group.label}
                  </span>
                  <ChevronDown
                    className={cn(
                      "h-4 w-4 text-ink-muted transition-transform",
                      isOpen ? "rotate-180" : "",
                    )}
                  />
                </button>
                <div
                  className={cn(
                    "grid transition-[grid-template-rows] duration-300 ease-out",
                    isOpen ? "grid-rows-[1fr]" : "grid-rows-[0fr]",
                  )}
                >
                  <div className="overflow-hidden">
                    <ul className="flex flex-col gap-1 border-t border-ink/10 p-2">
                      {group.items.map((item) => (
                        <li key={item.href}>
                          <Link
                            href={item.href}
                            className="block rounded-xl px-3 py-2 text-sm text-ink hover:bg-ink/5"
                          >
                            {item.label}
                          </Link>
                        </li>
                      ))}
                    </ul>
                  </div>
                </div>
              </li>
            );
          })}
        </ul>

        <div className="mt-6 grid gap-2">
          <Link href="/donate">
            <Button variant="terracotta" className="w-full">
              <Heart className="h-4 w-4" /> Donate
            </Button>
          </Link>
          <Link href="/sign-in">
            <Button variant="outline" className="w-full">
              Sign in
            </Button>
          </Link>
        </div>
      </nav>
    </Sheet>
  );
}
