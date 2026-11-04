import * as React from "react";
import { Facebook, Instagram, Twitter, Youtube } from "lucide-react";
import { cn } from "@/lib/utils";
import type { SocialKey } from "@/lib/kennel";

/** TikTok isn't in lucide-react, so we ship a small inline glyph. */
function TikTok({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="currentColor"
      aria-hidden="true"
      className={className}
    >
      <path d="M16.5 2h-2.7v13.6a2.9 2.9 0 1 1-2.9-2.9c.16 0 .31.01.46.04V9.95a6.04 6.04 0 1 0 5.14 5.97V8.6a7.32 7.32 0 0 0 4.5 1.55V7.42A4.42 4.42 0 0 1 16.5 2z" />
    </svg>
  );
}

/**
 * Label and icon per network. The URLs are not here: they are saved in
 * /admin/settings and passed in, so an icon only appears once its profile
 * is real (a bare instagram.com link reads as a fake profile).
 */
const NETWORKS: Record<SocialKey, { label: string; Icon: React.ComponentType<{ className?: string }> }> = {
  instagram: { label: "Instagram", Icon: Instagram },
  facebook: { label: "Facebook", Icon: Facebook },
  tiktok: { label: "TikTok", Icon: TikTok },
  youtube: { label: "YouTube", Icon: Youtube },
  x: { label: "X", Icon: Twitter },
};

export type SocialLink = { key: SocialKey; href: string };

type Variant = "dark" | "light";
type Size = "sm" | "md";

export function SocialLinks({
  links,
  variant = "light",
  size = "md",
  className,
}: {
  links: SocialLink[];
  variant?: Variant;
  size?: Size;
  className?: string;
}) {
  const dim = size === "sm" ? "h-8 w-8" : "h-9 w-9";
  const icon = size === "sm" ? "h-3.5 w-3.5" : "h-4 w-4";
  const styles =
    variant === "dark"
      ? "border-cream-50/15 bg-cream-50/[0.04] text-cream-50/70 hover:border-cream-50/40 hover:bg-cream-50/10 hover:text-cream-50"
      : "border-ink/10 bg-cream-50 text-ink-muted hover:border-ink/30 hover:bg-ink hover:text-cream-50";

  if (links.length === 0) return null;

  return (
    <ul className={cn("flex items-center gap-2", className)}>
      {links.map(({ key, href }) => {
        const { label, Icon } = NETWORKS[key];
        return (
        <li key={key}>
          <a
            href={href}
            target="_blank"
            rel="noopener noreferrer"
            aria-label={label}
            className={cn(
              "grid place-items-center rounded-full border transition-[border-color,background-color,color,transform] duration-300 hover:-translate-y-0.5",
              dim,
              styles,
            )}
          >
            <Icon className={icon} />
          </a>
        </li>
        );
      })}
    </ul>
  );
}
