"use client";

import { InstallAppButton } from "@/components/pwa/install-app";
import * as React from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Heart, Menu, Search, ShoppingBag, UserRound } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Avatar } from "@/components/ui/avatar";
import { Logo } from "@/components/layout/logo";
import { MobileNav } from "@/components/layout/mobile-nav";
import { CommandMenu } from "@/components/layout/command-menu";
import { cn } from "@/lib/utils";
import { useMe } from "@/components/layout/me-provider";

const NAV_LINKS = [
  { label: "Puppies for sale", href: "/adopt" },
  { label: "Breeds", href: "/breeds" },
  { label: "Delivery", href: "/puppies-for-sale" },
  { label: "Guides", href: "/guides" },
  { label: "About", href: "/about" },
  { label: "Contact", href: "/contact" },
] as const;

export function SiteHeader() {
  // Loaded in the browser so the page itself can be cached for everyone.
  const { user, cartCount } = useMe();
  const [scrolled, setScrolled] = React.useState(false);
  const [mobileOpen, setMobileOpen] = React.useState(false);
  const [cmdOpen, setCmdOpen] = React.useState(false);
  const pathname = usePathname();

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
    };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, []);

  React.useEffect(() => {
    setMobileOpen(false);
    setCmdOpen(false);
  }, [pathname]);

  const isActive = (href: string) =>
    pathname === href || pathname.startsWith(`${href}/`);

  return (
    <>
      <header
        className={cn(
          // Safe-area padding keeps the bar clear of the phone's status bar
          // (clock, battery, Wi-Fi), since the viewport uses viewport-fit=cover.
          "sticky top-0 z-40 pt-[env(safe-area-inset-top)] transition-[background-color,backdrop-filter,border-color,box-shadow] duration-300",
          scrolled
            ? "border-b border-ink/10 bg-cream-100/85 backdrop-blur-md"
            : "border-b border-transparent",
        )}
      >
        <div className="container flex h-16 items-center justify-between gap-2 sm:gap-4 md:h-20 md:gap-6">
          <Logo />

          {/* Desktop nav — flat, direct links with active underline */}
          <nav aria-label="Primary" className="hidden lg:block">
            <ul className="flex items-center gap-1">
              {NAV_LINKS.map((link) => {
                const active = isActive(link.href);
                return (
                  <li key={link.href}>
                    <Link
                      href={link.href}
                      className={cn(
                        "relative inline-flex items-center rounded-full px-4 py-2 text-sm font-medium transition",
                        active
                          ? "text-ink"
                          : "text-ink-muted hover:text-ink",
                      )}
                    >
                      {link.label}
                      {active ? (
                        <span
                          aria-hidden
                          className="absolute -bottom-0.5 left-1/2 h-[3px] w-6 -translate-x-1/2 rounded-full bg-terracotta"
                        />
                      ) : null}
                    </Link>
                  </li>
                );
              })}
            </ul>
          </nav>

          <div className="flex items-center gap-0.5 sm:gap-1">
            <button
              type="button"
              onClick={() => setCmdOpen(true)}
              aria-label="Search"
              // Hidden on the narrowest phones so menu, cart and install fit.
              className="hidden h-10 w-10 items-center justify-center rounded-full text-ink-muted transition hover:bg-ink/5 hover:text-ink min-[375px]:inline-flex"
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
                aria-label="Sign in"
                className="hidden h-10 w-10 items-center justify-center rounded-full text-ink-muted transition hover:bg-ink/5 hover:text-ink md:inline-flex"
              >
                <UserRound className="h-5 w-5" />
              </Link>
            )}

            <InstallAppButton className="sm:mr-1" />

            <Link
              href="/cart"
              aria-label={`Cart · ${cartCount} item${cartCount === 1 ? "" : "s"}`}
              className="relative inline-flex h-9 w-9 items-center justify-center rounded-full text-ink-muted transition hover:bg-ink/5 hover:text-ink min-[360px]:h-10 min-[360px]:w-10"
            >
              <ShoppingBag className="h-5 w-5" />
              {cartCount > 0 ? (
                <span className="absolute right-1.5 top-1.5 grid h-4 min-w-4 place-items-center rounded-full bg-terracotta px-1 text-[10px] font-semibold text-cream-50">
                  {cartCount > 99 ? "99+" : cartCount}
                </span>
              ) : null}
            </Link>

            <Link href="/apply" className="hidden md:inline-flex">
              <Button variant="terracotta" size="sm" className="ml-2">
                <Heart className="h-4 w-4" />
                Reserve a puppy
              </Button>
            </Link>

            <button
              type="button"
              onClick={() => setMobileOpen(true)}
              aria-label="Open menu"
              className="inline-flex h-9 w-9 items-center justify-center rounded-full text-ink min-[360px]:h-10 min-[360px]:w-10 lg:hidden"
            >
              <Menu className="h-5 w-5" />
            </button>
          </div>
        </div>
      </header>

      <MobileNav open={mobileOpen} onOpenChange={setMobileOpen} />
      <CommandMenu open={cmdOpen} onOpenChange={setCmdOpen} />
    </>
  );
}
