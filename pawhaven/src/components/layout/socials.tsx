import * as React from "react";
import { Facebook, Instagram, Twitter, Youtube } from "lucide-react";
import { cn } from "@/lib/utils";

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

export const SOCIALS = [
  {
    label: "Instagram",
    href: "https://instagram.com/adoptsphere",
    Icon: Instagram,
  },
  {
    label: "Facebook",
    href: "https://facebook.com/adoptsphere",
    Icon: Facebook,
  },
  {
    label: "TikTok",
    href: "https://tiktok.com/@adoptsphere",
    Icon: TikTok,
  },
  {
    label: "YouTube",
    href: "https://youtube.com/@adoptsphere",
    Icon: Youtube,
  },
  {
    label: "X",
    href: "https://x.com/adoptsphere",
    Icon: Twitter,
  },
] as const;

type Variant = "dark" | "light";
type Size = "sm" | "md";

export function SocialLinks({
  variant = "light",
  size = "md",
  className,
}: {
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

  return (
    <ul className={cn("flex items-center gap-2", className)}>
      {SOCIALS.map(({ label, href, Icon }) => (
        <li key={label}>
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
      ))}
    </ul>
  );
}
