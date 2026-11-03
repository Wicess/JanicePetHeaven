import {
  BarChart3,
  Link2,
  Dog,
  Users,
  Inbox,
  LayoutDashboard,
  Mail,
  MessageCircle,
  PawPrint,
  Settings,
  ShoppingBag,
  Wallet,
  type LucideIcon,
} from "lucide-react";

/**
 * The admin navigation, defined once.
 *
 * Every later module appends its route here rather than editing JSX, which is
 * what keeps the desktop rail and the mobile drawer from drifting apart — they
 * render the same component from this same array.
 *
 * Labels use the breeder vocabulary settled in ADMIN-BLUEPRINT.md §2: Leads,
 * Reservations, Puppies. The database still says `PuppyEnquiry` and `Pet`;
 * operators do not.
 *
 * Only routes that exist are listed. The blueprint's §5 IA also plans Breed
 * programs, Buyers, Blog, Subscribers, Orders, Settings, Activity log and
 * Access — they go in as each module ships. A nav item pointing at a route
 * that was never built is worse than an absent one; the panel shipped with
 * exactly that bug in `/admin/medical`.
 */

export interface AdminNavItem {
  href: string;
  label: string;
  icon: LucideIcon;
  /** Optional one-liner, shown to screen readers as extra context. */
  description?: string;
}

export interface AdminNavGroup {
  title: string;
  items: AdminNavItem[];
}

export const NAV_GROUPS: AdminNavGroup[] = [
  {
    title: "Overview",
    items: [
      {
        href: "/admin",
        label: "Dashboard",
        icon: LayoutDashboard,
        description: "Today's pulse",
      },
      { href: "/admin/analytics", label: "Analytics", icon: BarChart3, description: "Traffic, sources and conversions" },
      { href: "/admin/visitors", label: "Visitors", icon: Users, description: "Who is on the site and where from" },
      { href: "/admin/campaigns", label: "Campaign links", icon: Link2, description: "Tracked links for posts, ads and flyers" },
    ],
  },
  {
    title: "Puppy pipeline",
    items: [
      { href: "/admin/pets", label: "Puppies", icon: PawPrint },
      { href: "/admin/breeds", label: "Breeds", icon: Dog, description: "Breed programs and their pages" },
      { href: "/admin/messages", label: "Messages", icon: MessageCircle, description: "Live chat with visitors" },
      { href: "/admin/enquiries", label: "Leads", icon: Inbox },
      { href: "/admin/reservations", label: "Reservations", icon: Wallet },
      { href: "/admin/applications", label: "Applications", icon: Mail },
    ],
  },
  {
    title: "Content & shop",
    items: [
      { href: "/admin/shop", label: "Products", icon: ShoppingBag },
    ],
  },
  {
    title: "Business",
    items: [{ href: "/admin/settings", label: "Settings", icon: Settings }],
  },
];

/**
 * Active-state matching.
 *
 * The dashboard root matches only on exact equality — without that carve-out
 * `/admin` prefixes every other admin route and the whole rail lights up at
 * once. Everything else also matches its own sub-tree, so a reservation detail
 * page keeps "Reservations" highlighted.
 */
export function isNavItemActive(href: string, pathname: string): boolean {
  if (href === "/admin") return pathname === "/admin";
  return pathname === href || pathname.startsWith(`${href}/`);
}

/** Flattened, for anything that needs to resolve a title from a path. */
export const NAV_ITEMS: AdminNavItem[] = NAV_GROUPS.flatMap((g) => g.items);
