import Link from "next/link";
import { cn } from "@/lib/utils";
import { KENNEL } from "@/lib/kennel";
import { PawMark } from "@/components/brand/paw-mark";

/**
 * Janice Pet Heaven logo: the paw mark plus the wordmark set in the site's display
 * font (live text, not an image — crisp at any size and in the brand face,
 * which an <img> SVG cannot load).
 */
export function Logo({
  className,
  short,
  tone = "dark",
}: {
  className?: string;
  /** When true, renders only the icon mark (no wordmark). */
  short?: boolean;
  /** "light" for use on dark backgrounds (the footer). */
  tone?: "dark" | "light";
}) {
  return (
    <Link
      href="/"
      aria-label={`${KENNEL.name} home`}
      className={cn("inline-flex min-h-10 flex-none items-center gap-2 min-[380px]:gap-2.5", className)}
    >
      <PawMark size={36} />
      {short ? null : <Wordmark tone={tone} />}
    </Link>
  );
}

export function Wordmark({
  tone = "dark",
  className,
}: {
  tone?: "dark" | "light";
  className?: string;
}) {
  return (
    <span
      className={cn(
        "font-display text-[1.15rem] font-semibold leading-none tracking-tight min-[380px]:text-[1.35rem] md:text-2xl",
        tone === "light" ? "text-cream-50" : "text-ink",
        className,
      )}
    >
      Janice Pet <span className="text-terracotta">Heaven</span>
    </span>
  );
}

/** Standalone mark, useful for badges and small placements. */
export function LogoMark({ className }: { className?: string }) {
  return (
    <span className={cn("inline-flex", className)}>
      <PawMark size={36} title={KENNEL.name} />
    </span>
  );
}
