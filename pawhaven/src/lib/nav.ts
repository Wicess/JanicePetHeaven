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
      title: "Four breed programs",
      description:
        "Health testing, honest downsides, and what each breed actually costs to keep.",
      href: "/breeds",
    },
    // Breed hubs are the highest-intent landing pages on the site, so they get
    // a real navigation path rather than being reachable only from a filter.
    items: BREED_PROGRAMS.map((b) => ({
      label: b.breed,
      href: `/breeds/${b.slug}`,
      description: b.tagline,
    })),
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
        label: "Available puppies",
        href: "/adopt",
        description: "Every puppy ready for a new home.",
      },
      {
        label: "Adoption process",
        href: "/adoption-process",
        description: "Eight clear steps from first click to first day home.",
      },
      {
        label: "Apply to adopt",
        href: "/apply",
        description: "Multi-step application with autosave.",
      },
      {
        label: "Become a foster",
        href: "/foster",
        description: "Open your home for a few weeks at a time.",
      },
      {
        label: "Volunteer",
        href: "/volunteer",
        description: "Walking, transport, photography, events.",
      },
      {
        label: "Events",
        href: "/events",
        description: "Adoption fairs and meet-and-greets near you.",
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
      {
        label: "Rescue stories",
        href: "/blog/category/rescue-stories",
      },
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

export const footerNav: { title: string; items: NavItem[] }[] = [
  {
    title: "Adopt",
    items: [
      { label: "Find a dog", href: "/adopt" },
      { label: "Adoption process", href: "/adoption-process" },
      { label: "Apply to adopt", href: "/apply" },
      { label: "Foster", href: "/foster" },
      { label: "Volunteer", href: "/volunteer" },
      { label: "Events", href: "/events" },
    ],
  },
  {
    title: "Shop",
    items: [
      { label: "All products", href: "/shop" },
      { label: "Collars & leashes", href: "/shop/category/collars-leashes" },
      { label: "Beds & blankets", href: "/shop/category/beds-blankets" },
      { label: "Toys & chews", href: "/shop/category/toys-chews" },
      { label: "Starter kits", href: "/shop/category/starter-kits" },
    ],
  },
  {
    title: "Resources",
    items: [
      { label: "Blog", href: "/blog" },
      { label: "FAQ", href: "/faq" },
      { label: "Donate", href: "/donate" },
    ],
  },
  {
    title: "Organization",
    items: [
      { label: "About us", href: "/about" },
      { label: "Meet the team", href: "/team" },
      { label: "Contact", href: "/contact" },
      { label: "Privacy", href: "/privacy" },
      { label: "Terms", href: "/terms" },
      { label: "Accessibility", href: "/accessibility" },
    ],
  },
];

export const commandSuggestions: NavItem[] = [
  { label: "Find a dog", href: "/adopt" },
  { label: "Apply to adopt", href: "/apply" },
  { label: "Adoption process", href: "/adoption-process" },
  { label: "Foster a dog", href: "/foster" },
  { label: "Shop", href: "/shop" },
  { label: "Donate", href: "/donate" },
  { label: "Blog", href: "/blog" },
  { label: "Contact", href: "/contact" },
];
