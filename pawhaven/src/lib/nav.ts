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

export const primaryNav: NavGroup[] = [
  {
    label: "Adopt",
    href: "/adopt",
    featured: {
      title: "Browse all dogs",
      description:
        "Filter by breed, size, energy, and compatibility — and find a match this week.",
      href: "/adopt",
    },
    items: [
      {
        label: "Available pets",
        href: "/adopt",
        description: "Every dog ready for a new home.",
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
        description: "Stories, guides, and rescue updates.",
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
