import Link from "next/link";
import {
  Calendar,
  HandHeart,
  Heart,
  PawPrint,
  ShoppingBag,
  Users,
  type LucideIcon,
} from "lucide-react";
import { ArrowRight } from "lucide-react";
import { cn } from "@/lib/utils";

interface CategoryCard {
  href: string;
  label: string;
  blurb: string;
  cta: string;
  icon: LucideIcon;
  /** Tailwind utility classes for backdrop + accent. */
  bg: string;
  accent: string;
}

const CATEGORIES: CategoryCard[] = [
  {
    href: "/adopt",
    label: "Adopt a dog",
    blurb: "Browse every dog in our U.S. network.",
    cta: "Find a match",
    icon: PawPrint,
    bg: "bg-terracotta/15",
    accent: "text-terracotta-dark",
  },
  {
    href: "/foster",
    label: "Foster a dog",
    blurb: "Open your home for a few weeks.",
    cta: "Become a foster",
    icon: HandHeart,
    bg: "bg-sage/30",
    accent: "text-sage-dark",
  },
  {
    href: "/volunteer",
    label: "Volunteer",
    blurb: "Walking, transport, photography, events.",
    cta: "Sign up",
    icon: Users,
    bg: "bg-amber-100",
    accent: "text-amber-800",
  },
  {
    href: "/shop",
    label: "Shop supplies",
    blurb: "Curated gear that funds rescue.",
    cta: "Visit the shop",
    icon: ShoppingBag,
    bg: "bg-cream-200",
    accent: "text-ink",
  },
  {
    href: "/donate",
    label: "Donate",
    blurb: "Cover vaccines, surgery, foster care.",
    cta: "Give today",
    icon: Heart,
    bg: "bg-terracotta-light/30",
    accent: "text-terracotta-dark",
  },
  {
    href: "/events",
    label: "Events",
    blurb: "Adoption fairs, fundraisers, meet-ups.",
    cta: "See upcoming",
    icon: Calendar,
    bg: "bg-sage-light/40",
    accent: "text-sage-dark",
  },
];

export function CategoryGrid() {
  return (
    <section className="border-t border-ink/10 bg-cream-50">
      <div className="container py-14 md:py-20">
        <div className="flex flex-wrap items-end justify-between gap-6">
          <div>
            <span className="text-xs uppercase tracking-[0.18em] text-ink-muted">
              Where to start
            </span>
            <h2 className="mt-2 font-display text-4xl leading-[1] tracking-tight md:text-5xl">
              How can we help?
            </h2>
          </div>
          <p className="max-w-md text-sm text-ink-muted">
            Whether you&apos;re ready to adopt today or curious about
            fostering, pick a path. We&apos;ll take it from there.
          </p>
        </div>

        <ul className="mt-10 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {CATEGORIES.map((c) => (
            <li key={c.href}>
              <Link
                href={c.href}
                className={cn(
                  "group flex h-full flex-col gap-5 rounded-[1.75rem] p-6 transition",
                  "hover:-translate-y-0.5 hover:shadow-[0_30px_60px_-30px_rgba(17,17,15,0.18)]",
                  c.bg,
                )}
              >
                <div className="flex items-center justify-between">
                  <span
                    className={cn(
                      "grid h-12 w-12 place-items-center rounded-2xl bg-cream-50 shadow-sm",
                      c.accent,
                    )}
                  >
                    <c.icon className="h-5 w-5" aria-hidden />
                  </span>
                  <ArrowRight
                    className={cn(
                      "h-5 w-5 text-ink-muted transition-transform group-hover:translate-x-1",
                      c.accent,
                    )}
                  />
                </div>
                <div>
                  <h3 className="font-display text-2xl tracking-tight md:text-3xl">
                    {c.label}
                  </h3>
                  <p className="mt-2 text-sm text-ink/75">{c.blurb}</p>
                </div>
                <span
                  className={cn(
                    "mt-auto inline-flex items-center gap-1 text-sm font-medium",
                    c.accent,
                  )}
                >
                  {c.cta}
                </span>
              </Link>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
