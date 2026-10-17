"use client";

import Link from "next/link";
import { ArrowRight, Heart } from "lucide-react";
import { Sheet } from "@/components/ui/sheet";
import { Button } from "@/components/ui/button";

const PRIMARY = [
  { label: "Puppies for sale", href: "/adopt" },
  { label: "Breeds", href: "/breeds" },
  { label: "Delivery", href: "/puppies-for-sale" },
  { label: "Guides", href: "/guides" },
  { label: "About", href: "/about" },
] as const;

const SECONDARY = [
  { label: "French Bulldog puppies", href: "/breeds/french-bulldog" },
  { label: "Cavapoo puppies", href: "/breeds/cavapoo" },
  { label: "Poodle puppies", href: "/breeds/poodle" },
  { label: "How buying works", href: "/adoption-process" },
  { label: "Reserve a puppy", href: "/apply" },
  { label: "FAQ & health guarantee", href: "/faq" },
  { label: "Contact", href: "/contact" },
] as const;

export function MobileNav({
  open,
  onOpenChange,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}) {
  return (
    <Sheet open={open} onOpenChange={onOpenChange} side="right" title="Menu">
      <nav aria-label="Mobile primary" className="flex flex-col gap-8">
        <ul className="flex flex-col gap-1">
          {PRIMARY.map((link) => (
            <li key={link.href}>
              <Link
                href={link.href}
                className="flex items-center justify-between rounded-2xl px-4 py-3.5 font-display text-2xl tracking-tight transition hover:bg-ink/5"
              >
                <span>{link.label}</span>
                <ArrowRight className="h-4 w-4 text-ink-muted" />
              </Link>
            </li>
          ))}
        </ul>

        <div>
          <p className="px-4 text-xs uppercase tracking-[0.16em] text-ink-muted">
            Quick links
          </p>
          <ul className="mt-3 flex flex-col gap-0.5">
            {SECONDARY.map((link) => (
              <li key={link.href}>
                <Link
                  href={link.href}
                  className="block rounded-xl px-4 py-2.5 text-sm text-ink-muted transition hover:bg-ink/5 hover:text-ink"
                >
                  {link.label}
                </Link>
              </li>
            ))}
          </ul>
        </div>

        <div className="mt-auto grid gap-2 pt-6">
          <Link href="/apply">
            <Button variant="terracotta" size="lg" className="w-full">
              <Heart className="h-4 w-4" /> Reserve a puppy
            </Button>
          </Link>
          <Link href="/sign-in">
            <Button variant="outline" size="lg" className="w-full">
              Sign in
            </Button>
          </Link>
        </div>
      </nav>
    </Sheet>
  );
}
