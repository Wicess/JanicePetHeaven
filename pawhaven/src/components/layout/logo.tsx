import Image from "next/image";
import Link from "next/link";
import { cn } from "@/lib/utils";
import { KENNEL } from "@/lib/kennel";
import { PawMark } from "@/components/brand/paw-mark";

/** width / height of the wordmark artwork. */
export const WORDMARK_RATIO = 882 / 440;
export const WORDMARK_SRC = {
  dark: "/brand/janicepetheaven-wordmark.png",
  light: "/brand/janicepetheaven-wordmark-light.png",
} as const;

/**
 * Janice Pet Heaven logo: the haloed puppy mark beside the script wordmark
 * ("Janice" over "PET HEAVEN"), both cut out of the owner's artwork.
 */
export function Logo({
  className,
  short,
  tone = "dark",
  size = "md",
}: {
  className?: string;
  /** When true, renders only the puppy mark (no wordmark). */
  short?: boolean;
  /** "light" for use on dark backgrounds (the footer). */
  tone?: "dark" | "light";
  /** "lg" for roomy placements such as the footer. */
  size?: "md" | "lg";
}) {
  const lg = size === "lg";
  return (
    <Link
      href="/"
      aria-label={`${KENNEL.name} home`}
      className={cn("inline-flex min-h-10 flex-none items-center gap-2 md:gap-2.5", className)}
    >
      <PawMark
        size={lg ? 72 : 50}
        priority={!lg}
        className={lg ? "h-[64px] w-auto md:h-[72px]" : "h-[44px] w-auto md:h-[52px]"}
      />
      {short ? null : (
        <Wordmark
          tone={tone}
          priority={!lg}
          className={lg ? "h-[60px] w-auto md:h-[68px]" : "h-[42px] w-auto md:h-[50px]"}
        />
      )}
    </Link>
  );
}

/** The script wordmark as an image. Decorative by default: pass `alt` when it stands alone. */
export function Wordmark({
  tone = "dark",
  className,
  height = 50,
  alt = "",
  priority,
}: {
  tone?: "dark" | "light";
  className?: string;
  height?: number;
  alt?: string;
  priority?: boolean;
}) {
  return (
    <Image
      src={WORDMARK_SRC[tone]}
      alt={alt}
      aria-hidden={alt ? undefined : true}
      width={Math.round(height * WORDMARK_RATIO)}
      height={height}
      priority={priority}
      draggable={false}
      className={cn("shrink-0 select-none", className)}
    />
  );
}

/** Standalone mark, useful for badges and small placements. */
export function LogoMark({ className }: { className?: string }) {
  return (
    <span className={cn("inline-flex", className)}>
      <PawMark size={40} title={KENNEL.name} />
    </span>
  );
}
