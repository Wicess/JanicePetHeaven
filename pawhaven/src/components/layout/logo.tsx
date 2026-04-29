import Link from "next/link";
import Image from "next/image";
import { cn } from "@/lib/utils";

const FULL = "/brand/adoptsphere-logo.png";
const MARK = "/brand/adoptsphere-mark.png";

const FULL_W = 674;
const FULL_H = 462;
const MARK_W = 265;
const MARK_H = 448;

export function Logo({
  className,
  short,
}: {
  className?: string;
  /** When true, renders only the icon mark (no wordmark). */
  short?: boolean;
}) {
  if (short) {
    return (
      <Link
        href="/"
        aria-label="AdoptSphere home"
        className={cn("inline-flex items-center", className)}
      >
        <Image
          src={MARK}
          alt="AdoptSphere"
          width={MARK_W}
          height={MARK_H}
          priority
          className="h-9 w-auto"
        />
      </Link>
    );
  }

  return (
    <Link
      href="/"
      aria-label="AdoptSphere home"
      className={cn("inline-flex items-center", className)}
    >
      <Image
        src={FULL}
        alt="AdoptSphere"
        width={FULL_W}
        height={FULL_H}
        priority
        className="h-9 w-auto md:h-10"
      />
    </Link>
  );
}

/**
 * Standalone mark, useful for badges, social, and OG cards.
 */
export function LogoMark({ className }: { className?: string }) {
  return (
    <Image
      src={MARK}
      alt="AdoptSphere"
      width={MARK_W}
      height={MARK_H}
      className={cn("h-9 w-auto", className)}
    />
  );
}
