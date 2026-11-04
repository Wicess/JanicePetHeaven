export interface NavItem {
  label: string;
  href: string;
  description?: string;
}

export interface NavGroup {
  label: string;
  href?: string;
  featured?: { title: string; description: string; href: string };
  items: NavItem[];
}

import { BREED_PROGRAMS } from "@/lib/breed-programs";

export const primaryNav: NavGroup[] = [
  {
    label: "Our breeds",
    href: "/breeds",
    featured: {
      get title() {
        return `${BREED_PROGRAMS.length} breed programs`;
      },
      description:
        "Health testing, honest downsides, and what each breed actually costs to keep.",
      href: "/breeds",
    },
    // Breed hubs are the highest-intent landing pages on the site, so they get
    // a real navigation path rather than being reachable only from a filter.
    // A getter: BREED_PROGRAMS is refreshed from the database after import.
    get items() {
      return BREED_PROGRAMS.map((b) => ({
        label: b.breed,
        href: `/breeds/${b.slug}`,
        description: b.tagline,
      }));
    },
  },
  {
    label: "Puppies",
    href: "/adopt",
    featured: {
      title: "Browse available puppies",
      description:
        "Filter by breed, size, energy, and compatibility — every one with full records.",
      href: "/adopt",
    },
    items: [
      {
        label: "Puppies for sale",
        href: "/adopt",
        description: "Every puppy available right now.",
      },
      {
        label: "Puppies by state",
        href: "/puppies-for-sale",
        description: "Delivered to all 50 states — driven or flight nanny.",
      },
      {
        label: "How buying works",
        href: "/adoption-process",
        description: "Video call, reserve, vet check, delivery.",
      },
      {
        label: "Reserve a puppy",
        href: "/apply",
        description: "Two minutes; the full information pack comes by email.",
      },
    ],
  },
  {
    label: "Shop",
    href: "/shop",
    featured: {
      title: "Adoption starter kit",
      description:
        "Everything a new dog needs in their first week — bundled.",
      href: "/shop/category/starter-kits",
    },
    items: [
      { label: "Collars & leashes", href: "/shop/category/collars-leashes" },
      { label: "Beds & blankets", href: "/shop/category/beds-blankets" },
      { label: "Toys & chews", href: "/shop/category/toys-chews" },
      { label: "Bowls & feeders", href: "/shop/category/bowls-feeders" },
      { label: "Grooming", href: "/shop/category/grooming" },
      { label: "Starter kits", href: "/shop/category/starter-kits" },
    ],
  },
  {
    label: "Resources",
    href: "/blog",
    items: [
      {
        label: "Blog",
        href: "/blog",
        description: "Breed guides, health testing, and puppy care.",
      },
      {
        label: "Adoption tips",
        href: "/blog/category/adoption-tips",
      },
      { label: "Puppy care", href: "/blog/category/puppy-care" },
      { label: "Training", href: "/blog/category/training" },
      { label: "FAQ", href: "/faq" },
    ],
  },
  {
    label: "About",
    href: "/about",
    items: [
      { label: "About us", href: "/about" },
      { label: "Meet the team", href: "/team" },
      { label: "Contact", href: "/contact" },
    ],
  },
];

/* Every page carries the footer, so these are the site's strongest internal
   links: keyword-anchored, pointed at the pages built to rank. Rescue-era
   links (Foster, Volunteer, Donate, Events) and empty shop categories were
   spending that weight on pages no puppy buyer is looking for. */
export const footerNav: { title: string; items: NavItem[] }[] = [
  {
    title: "Puppies for sale",
    get items() {
      return [
        ...BREED_PROGRAMS.map((b) => ({
          label: `${b.breed} puppies`,
          href: `/breeds/${b.slug}`,
        })),
        { label: "All available puppies", href: "/adopt" },
        { label: "Puppies by state", href: "/puppies-for-sale" },
        { label: "Christmas puppies", href: "/christmas-puppies-for-sale" },
      ];
    },
  },
  {
    title: "Delivery",
    items: [
      { label: "Texas", href: "/puppies-for-sale/texas" },
      { label: "Florida", href: "/puppies-for-sale/florida" },
      { label: "California", href: "/puppies-for-sale/california" },
      { label: "New York", href: "/puppies-for-sale/new-york" },
      { label: "North Carolina", href: "/puppies-for-sale/north-carolina" },
      { label: "All 50 states", href: "/puppies-for-sale" },
    ],
  },
  {
    title: "Buying a puppy",
    items: [
      { label: "How it works", href: "/adoption-process" },
      { label: "Reserve a puppy", href: "/apply" },
      { label: "FAQ & health guarantee", href: "/faq" },
      { label: "Puppy guides", href: "/guides" },
      { label: "Cost guides", href: "/guides#costs" },
      { label: "Blog", href: "/blog" },
    ],
  },
  {
    title: "Company",
    items: [
      { label: "About us", href: "/about" },
      { label: "Contact", href: "/contact" },
      { label: "Privacy", href: "/privacy" },
      { label: "Terms", href: "/terms" },
      { label: "Accessibility", href: "/accessibility" },
    ],
  },
];

export const commandSuggestions: NavItem[] = [
  { label: "Puppies for sale", href: "/adopt" },
  { label: "Puppies by state", href: "/puppies-for-sale" },
  { label: "Reserve a puppy", href: "/apply" },
  { label: "How buying works", href: "/adoption-process" },
  { label: "Puppy guides", href: "/guides" },
  { label: "Blog", href: "/blog" },
  { label: "Contact", href: "/contact" },
];
