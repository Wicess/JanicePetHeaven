"use client";

import * as React from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  Calendar,
  HandHeart,
  Home,
  LogOut,
  Mail,
  Menu,
  PawPrint,
  ShoppingBag,
  Sparkles,
  Stethoscope,
  Users,
  X,
} from "lucide-react";
import { Logo } from "@/components/layout/logo";
import { Avatar } from "@/components/ui/avatar";
import { cn } from "@/lib/utils";
import type { SessionUser } from "@/lib/auth";

interface NavItem {
  label: string;
  href: string;
  icon: React.ElementType;
  match?: (pathname: string) => boolean;
}

const NAV: NavItem[] = [
  {
    label: "Overview",
    href: "/admin",
    icon: Home,
    match: (p) => p === "/admin",
  },
  { label: "Pets", href: "/admin/pets", icon: PawPrint },
  { label: "Applications", href: "/admin/applications", icon: Mail },
  { label: "Fosters", href: "/admin/fosters", icon: HandHeart },
  { label: "Volunteers", href: "/admin/volunteers", icon: Users },
  { label: "Events", href: "/admin/events", icon: Calendar },
  { label: "Medical", href: "/admin/medical", icon: Stethoscope },
  { label: "Shop", href: "/admin/shop", icon: ShoppingBag },
];

export function AdminShell({
  user,
  children,
}: {
  user: SessionUser;
  children: React.ReactNode;
}) {
  const [open, setOpen] = React.useState(false);
  const pathname = usePathname();

  React.useEffect(() => setOpen(false), [pathname]);

  return (
    <div className="flex min-h-[calc(100vh-5rem)] flex-1">
      {/* Mobile top bar */}
      <div className="fixed inset-x-0 top-0 z-30 flex h-14 items-center justify-between gap-3 border-b border-ink/10 bg-cream-100 px-4 lg:hidden">
        <Logo />
        <button
          type="button"
          onClick={() => setOpen((o) => !o)}
          aria-label={open ? "Close menu" : "Open menu"}
          className="grid h-10 w-10 place-items-center rounded-full text-ink"
        >
          {open ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
        </button>
      </div>

      {/* Sidebar */}
      <aside
        className={cn(
          "fixed inset-y-0 left-0 z-40 flex w-72 flex-col border-r border-ink/10 bg-cream-50 transition-transform duration-300 ease-out",
          "lg:sticky lg:top-0 lg:h-screen lg:translate-x-0",
          open ? "translate-x-0" : "-translate-x-full",
        )}
      >
        <div className="flex h-20 items-center border-b border-ink/10 px-6">
          <Logo />
        </div>

        <div className="border-b border-ink/10 px-6 py-5">
          <div className="flex items-center gap-3">
            <Avatar size="md" name={user.name ?? user.email} />
            <div className="min-w-0">
              <p className="truncate font-display text-sm tracking-tight">
                {user.name ?? user.email}
              </p>
              <p className="text-xs text-ink-muted">
                {user.role === "ADMIN" ? "Admin" : "Staff"}
              </p>
            </div>
          </div>
        </div>

        <nav className="flex-1 overflow-y-auto p-3">
          <ul className="flex flex-col gap-0.5">
            {NAV.map((item) => {
              const active = item.match
                ? item.match(pathname)
                : pathname === item.href ||
                  pathname.startsWith(`${item.href}/`);
              return (
                <li key={item.href}>
                  <Link
                    href={item.href}
                    className={cn(
                      "flex items-center gap-3 rounded-2xl px-4 py-2.5 text-sm transition",
                      active
                        ? "bg-ink text-cream-50"
                        : "text-ink hover:bg-ink/5",
                    )}
                  >
                    <item.icon className="h-4 w-4" aria-hidden />
                    {item.label}
                  </Link>
                </li>
              );
            })}
          </ul>

          <div className="mt-6 border-t border-ink/10 pt-3">
            <Link
              href="/"
              className="flex items-center gap-3 rounded-2xl px-4 py-2.5 text-sm text-ink-muted transition hover:bg-ink/5 hover:text-ink"
            >
              <Sparkles className="h-4 w-4" />
              View public site
            </Link>
            <Link
              href="/sign-out"
              className="flex items-center gap-3 rounded-2xl px-4 py-2.5 text-sm text-ink-muted transition hover:bg-ink/5 hover:text-ink"
            >
              <LogOut className="h-4 w-4" />
              Sign out
            </Link>
          </div>
        </nav>
      </aside>

      {/* Backdrop on mobile */}
      {open ? (
        <button
          type="button"
          aria-label="Close menu"
          onClick={() => setOpen(false)}
          className="fixed inset-0 z-30 bg-ink/30 backdrop-blur-sm lg:hidden"
        />
      ) : null}

      {/* Main */}
      <main className="flex-1 pt-14 lg:pt-0">{children}</main>
    </div>
  );
}
