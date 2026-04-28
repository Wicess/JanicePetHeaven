import Link from "next/link";
import { cn } from "@/lib/utils";

export function Logo({
  className,
  short,
}: {
  className?: string;
  short?: boolean;
}) {
  return (
    <Link
      href="/"
      aria-label="Pawhaven home"
      className={cn(
        "inline-flex items-center gap-2 font-display text-2xl tracking-tight text-ink",
        className,
      )}
    >
      <span className="relative grid h-8 w-8 place-items-center rounded-full bg-ink text-cream-50">
        <span className="block h-2 w-2 rounded-full bg-cream-50" />
        <span className="absolute -right-0.5 -top-0.5 h-2 w-2 rounded-full bg-terracotta ring-2 ring-cream-100" />
      </span>
      {short ? null : (
        <span>
          paw<em className="not-italic text-terracotta">haven</em>
        </span>
      )}
    </Link>
  );
}
