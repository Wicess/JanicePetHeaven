"use client";

import * as React from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  ChevronDown,
  Heart,
  Menu,
  Search,
  ShoppingBag,
  UserRound,
} from "lucide-react";
import { primaryNav, type NavGroup } from "@/lib/nav";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { Avatar } from "@/components/ui/avatar";
import { Logo } from "@/components/layout/logo";
import { MobileNav } from "@/components/layout/mobile-nav";
import { CommandMenu } from "@/components/layout/command-menu";
import type { SessionUser } from "@/lib/auth";

const HOVER_CLOSE_DELAY = 140;

export function SiteHeader({
  user,
  cartCount = 0,
}: {
  user: SessionUser | null;
  cartCount?: number;
}) {
  const [scrolled, setScrolled] = React.useState(false);
  const [activeMenu, setActiveMenu] = React.useState<string | null>(null);
  const [mobileOpen, setMobileOpen] = React.useState(false);
  const [cmdOpen, setCmdOpen] = React.useState(false);
  const pathname = usePathname();
  const closeTimer = React.useRef<number | null>(null);

  React.useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 12);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  React.useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        setCmdOpen((v) => !v);
      }
      if (e.key === "Escape") setActiveMenu(null);
    };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, []);

  React.useEffect(() => {
    setActiveMenu(null);
    setMobileOpen(false);
    setCmdOpen(false);
  }, [pathname]);

  const openMenu = (label: string) => {
    if (closeTimer.current) window.clearTimeout(closeTimer.current);
    setActiveMenu(label);
  };

  const scheduleClose = () => {
    if (closeTimer.current) window.clearTimeout(closeTimer.current);
    closeTimer.current = window.setTimeout(
      () => setActiveMenu(null),
      HOVER_CLOSE_DELAY,
    );
  };

  return (
    <>
      <header
        className={cn(
          "sticky top-0 z-40 transition-[background-color,backdrop-filter,border-color] duration-300",
          scrolled || activeMenu
            ? "border-b border-ink/10 bg-cream-100/85 backdrop-blur-md"
            : "border-b border-transparent",
        )}
        onMouseLeave={scheduleClose}
      >
        <div className="container flex h-16 items-center justify-between gap-6 md:h-20">
          <div className="flex items-center gap-10">
            <Logo />

            <nav aria-label="Primary" className="hidden lg:block">
              <ul className="flex items-center gap-1">
                {primaryNav.map((group) => (
                  <li
                    key={group.label}
                    onMouseEnter={() => openMenu(group.label)}
                    onMouseLeave={scheduleClose}
                  >
                    <NavTrigger
                      group={group}
                      active={activeMenu === group.label}
                      onActivate={() => openMenu(group.label)}
                    />
                  </li>
                ))}
              </ul>
            </nav>
          </div>

          <div className="flex items-center gap-1">
            <button
              type="button"
              onClick={() => setCmdOpen(true)}
              aria-label="Search"
              className="hidden h-10 items-center gap-2 rounded-full border border-ink/10 bg-cream-50 px-4 text-sm text-ink-muted transition hover:border-ink/30 md:inline-flex"
            >
              <Search className="h-4 w-4" />
              <span>Search</span>
              <kbd className="ml-2 rounded-md border border-ink/10 bg-cream-100 px-1.5 py-0.5 font-mono text-[10px]">
                ⌘ K
              </kbd>
            </button>

            <button
              type="button"
              onClick={() => setCmdOpen(true)}
              aria-label="Search"
              className="inline-flex h-10 w-10 items-center justify-center rounded-full text-ink-muted transition hover:bg-ink/5 hover:text-ink md:hidden"
            >
              <Search className="h-5 w-5" />
            </button>

            {user ? (
              <Link
                href="/account"
                aria-label={`Account · ${user.name ?? user.email}`}
                className="hidden md:inline-flex"
              >
                <Avatar
                  size="sm"
                  name={user.name ?? user.email}
                  src={user.image ?? undefined}
                />
              </Link>
            ) : (
              <Link
                href="/sign-in"
                className="hidden md:inline-flex h-10 items-center gap-2 rounded-full border border-ink/15 bg-cream-50 px-4 text-sm font-medium text-ink transition hover:border-ink/40"
              >
                <UserRound className="h-4 w-4" />
                Sign in
              </Link>
            )}

            <Link
              href="/cart"
              aria-label={`Cart · ${cartCount} item${cartCount === 1 ? "" : "s"}`}
              className="relative inline-flex h-10 w-10 items-center justify-center rounded-full text-ink-muted transition hover:bg-ink/5 hover:text-ink"
            >
              <ShoppingBag className="h-5 w-5" />
              {cartCount > 0 ? (
                <span className="absolute right-1.5 top-1.5 grid h-4 min-w-4 place-items-center rounded-full bg-terracotta px-1 text-[10px] font-semibold text-cream-50">
                  {cartCount > 99 ? "99+" : cartCount}
                </span>
              ) : null}
            </Link>

            <Link
              href="/donate"
              className="hidden md:inline-flex"
            >
              <Button variant="terracotta" size="sm" className="ml-1">
                <Heart className="h-4 w-4" />
                Donate
              </Button>
            </Link>

            <button
              type="button"
              onClick={() => setMobileOpen(true)}
              aria-label="Open menu"
              className="inline-flex h-10 w-10 items-center justify-center rounded-full text-ink lg:hidden"
            >
              <Menu className="h-5 w-5" />
            </button>
          </div>
        </div>

        {primaryNav.map((group) => (
          <MegaMenu
            key={group.label}
            group={group}
            open={activeMenu === group.label}
            onMouseEnter={() => openMenu(group.label)}
            onMouseLeave={scheduleClose}
          />
        ))}
      </header>

      <MobileNav open={mobileOpen} onOpenChange={setMobileOpen} />
      <CommandMenu open={cmdOpen} onOpenChange={setCmdOpen} />
    </>
  );
}

function NavTrigger({
  group,
  active,
  onActivate,
}: {
  group: NavGroup;
  active: boolean;
  onActivate: () => void;
}) {
  const hasMenu = group.items.length > 0;
  return (
    <button
      type="button"
      {...(hasMenu
        ? { "aria-haspopup": "menu" as const, "aria-expanded": active }
        : {})}
      onFocus={onActivate}
      onClick={onActivate}
      className={cn(
        "inline-flex items-center gap-1 rounded-full px-4 py-2 text-sm font-medium transition",
        active ? "bg-ink/5 text-ink" : "text-ink hover:bg-ink/5",
      )}
    >
      {group.label}
      {hasMenu ? (
        <ChevronDown
          className={cn(
            "h-3.5 w-3.5 transition-transform",
            active ? "rotate-180" : "",
          )}
        />
      ) : null}
    </button>
  );
}

function MegaMenu({
  group,
  open,
  onMouseEnter,
  onMouseLeave,
}: {
  group: NavGroup;
  open: boolean;
  onMouseEnter: () => void;
  onMouseLeave: () => void;
}) {
  return (
    <div
      aria-label={group.label}
      data-open={open}
      onMouseEnter={onMouseEnter}
      onMouseLeave={onMouseLeave}
      className={cn(
        "absolute left-0 right-0 top-full origin-top border-t border-ink/10 bg-cream-50/95 backdrop-blur-md transition-all duration-300 ease-out",
        open
          ? "pointer-events-auto translate-y-0 opacity-100"
          : "pointer-events-none -translate-y-2 opacity-0",
      )}
    >
      <div className="container grid gap-10 py-10 md:grid-cols-3 lg:grid-cols-[1.1fr_2fr]">
        {group.featured ? (
          <Link
            href={group.featured.href}
            className="group flex h-full flex-col justify-between gap-6 rounded-3xl bg-gradient-to-br from-cream-200 via-sage-light to-cream-100 p-8"
          >
            <span className="inline-flex w-fit items-center gap-2 rounded-full bg-cream-50/80 px-3 py-1 text-xs uppercase tracking-[0.16em] text-ink-muted">
              Featured
            </span>
            <div>
              <p className="font-display text-3xl tracking-tight">
                {group.featured.title}
              </p>
              <p className="mt-3 max-w-xs text-sm text-ink-muted">
                {group.featured.description}
              </p>
            </div>
            <span className="text-sm font-medium text-ink underline-offset-4 group-hover:underline">
              Explore →
            </span>
          </Link>
        ) : null}

        <ul
          className={cn(
            "grid gap-1 sm:grid-cols-2",
            group.featured ? "" : "lg:col-span-full lg:grid-cols-3",
          )}
        >
          {group.items.map((item) => (
            <li key={item.href}>
              <Link
                href={item.href}
                className="group block rounded-2xl p-4 transition hover:bg-ink/5"
              >
                <span className="text-sm font-medium text-ink">
                  {item.label}
                </span>
                {item.description ? (
                  <span className="mt-1 block text-sm text-ink-muted">
                    {item.description}
                  </span>
                ) : null}
              </Link>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}
