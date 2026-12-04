import Image from "next/image";
import { cn } from "@/lib/utils";

/**
 * The Janice Pet Heaven mark: the haloed Cavapoo, cut out of the owner's
 * logo artwork (public/brand/janicepetheaven-mark.png). The face is filled
 * cream in the file itself, so the mark reads on light and dark grounds alike.
 *
 * Share cards and icons can't use this component (next/og needs inline
 * images): see brand-data-uri.ts and app/icon.png.
 */
export const BRAND_COLORS = {
  teal: "#1F6A78",
  terracotta: "#E2725B",
  cream: "#FCFAF6",
  ink: "#11110F",
} as const;

export const MARK_SRC = "/brand/janicepetheaven-mark.png";
/** width / height of the mark artwork. */
export const MARK_RATIO = 458 / 539;

export function PawMark({
  size = 48,
  title,
  tile = false,
  className,
  priority,
  unoptimized,
}: {
  /** Height in px. */
  size?: number;
  title?: string;
  /** Sit the mark on a round cream tile, for teal or busy backgrounds. */
  tile?: boolean;
  className?: string;
  priority?: boolean;
  /** Serve the PNG as-is (the offline page can't reach the image optimizer). */
  unoptimized?: boolean;
}) {
  if (tile) {
    return (
      <span
        className={cn("grid shrink-0 place-items-center rounded-full bg-cream-50", className)}
        style={{ width: size, height: size }}
      >
        <PawMark size={Math.round(size * 0.78)} title={title} priority={priority} unoptimized={unoptimized} />
      </span>
    );
  }
  return (
    <Image
      src={MARK_SRC}
      alt={title ?? ""}
      aria-hidden={title ? undefined : true}
      width={Math.round(size * MARK_RATIO)}
      height={size}
      priority={priority}
      unoptimized={unoptimized}
      className={cn("shrink-0 select-none", className)}
      draggable={false}
    />
  );
}
