import Link from "next/link";
import { ExternalLink, LogOut } from "lucide-react";
import { Avatar } from "@/components/ui/avatar";
import { NAV_GROUPS, isNavItemActive } from "@/lib/admin-nav";
import { ROLE_LABEL } from "@/lib/permissions";
import { adminSignOutAction } from "@/app/admin-login/actions";
import { KENNEL } from "@/lib/kennel";
import { cn } from "@/lib/utils";
import type { SessionUser } from "@/lib/auth";

/**
 * The sidebar body — a SERVER component, rendered twice.
 *
 * Mounted once in the fixed desktop rail and once inside the mobile drawer,
 * from the same source, so the two can never disagree about what the nav
 * contains or which item is active.
 *
 * Active state is computed here from the pathname the middleware puts on the
 * request (`x-pathname`), not from `usePathname()`. A client hook cannot know
 * the route during server render, so the first paint ships with nothing
 * highlighted and the correct item pops in on hydration — a visible flash on
 * every navigation.
 *
 * The surface is deliberately dark against the site's cream. An operator with
 * the public site open in the next tab should never have to look twice to know
 * which one they are typing into, and it matches the /admin-login screen.
 */
export function AdminSidebar({
  user,
  pathname,
  onNavigate,
}: {
  user: SessionUser;
  pathname: string;
  /** Rendered by the drawer to close itself on tap. Absent on desktop. */
  onNavigate?: React.ReactNode;
}) {
  return (
    <div className="flex h-full flex-col bg-[#1a0f2e] text-zinc-200">
      {/* Brand */}
      <div className="flex items-center gap-3 border-b border-white/10 px-5 py-5">
        <span className="grid h-9 w-9 flex-shrink-0 place-items-center rounded-xl bg-white/10 font-display text-sm text-white ring-1 ring-white/10">
          {KENNEL.name.slice(0, 2)}
        </span>
        <div className="min-w-0">
          <p className="truncate font-display text-base tracking-tight">
            {KENNEL.name}
          </p>
          <p className="text-[10px] font-semibold uppercase tracking-[0.18em] text-violet-300/80">
            Admin panel
          </p>
        </div>
        {onNavigate}
      </div>

      {/* Who am I */}
      <div className="flex items-center gap-3 border-b border-white/10 px-5 py-4">
        <Avatar size="sm" name={user.name ?? user.email} />
        <div className="min-w-0">
          <p className="truncate text-sm">{user.name ?? user.email}</p>
          <p className="text-xs text-white/40">{ROLE_LABEL[user.role]}</p>
        </div>
      </div>

      {/* Groups. `scrollbar-none` keeps the rail clean; it still scrolls. */}
      <nav
        aria-label="Admin"
        className="flex-1 overflow-y-auto px-3 py-4 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
      >
        {NAV_GROUPS.map((group) => (
          <div key={group.title} className="mb-5 last:mb-0">
            <p className="px-3 pb-2 text-[10px] font-bold uppercase tracking-[0.18em] text-zinc-500/80">
              {group.title}
            </p>
            <ul className="flex flex-col gap-0.5">
              {group.items.map((item) => {
                const active = isNavItemActive(item.href, pathname);
                return (
                  <li key={item.href}>
                    <Link
                      href={item.href}
                      aria-current={active ? "page" : undefined}
                      className={cn(
                        "group flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition",
                        "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/60",
                        active
                          ? "bg-gradient-to-r from-violet-500/95 to-fuchsia-500/90 text-white shadow-[0_8px_24px_-12px_rgba(168,85,247,0.6)]"
                          : "text-zinc-300/80 hover:bg-white/5 hover:text-white",
                      )}
                    >
                      <item.icon
                        className={cn(
                          "h-4 w-4 flex-shrink-0 transition",
                          active
                            ? "text-white"
                            : "text-zinc-400 group-hover:text-white",
                        )}
                        aria-hidden
                      />
                      <span className="truncate">{item.label}</span>
                      {item.description ? (
                        <span className="sr-only">{item.description}</span>
                      ) : null}
                    </Link>
                  </li>
                );
              })}
            </ul>
          </div>
        ))}
      </nav>

      {/* Footer */}
      <div className="border-t border-white/10 p-3">
        <a
          href="/"
          target="_blank"
          rel="noopener noreferrer"
          className="flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm text-white/55 transition hover:bg-white/10 hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/60"
        >
          <ExternalLink className="h-4 w-4" aria-hidden />
          View live site
        </a>
        <form action={adminSignOutAction}>
          <button
            type="submit"
            className="flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-left text-sm text-white/55 transition hover:bg-white/10 hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/60"
          >
            <LogOut className="h-4 w-4" aria-hidden />
            Sign out
          </button>
        </form>
      </div>
    </div>
  );
}
