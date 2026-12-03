import Link from "next/link";
import { ShieldCheck } from "lucide-react";
import { businessFacts } from "@/lib/business-facts";

/**
 * The first thing on a puppy page, before the photos.
 *
 * Buyers arrive suspicious — pet scams are roughly a quarter of all online
 * shopping fraud reported to the BBB, and over half start on a site found
 * through search. Leading with verifiable credentials rather than a cute
 * photo is the single cheapest thing that separates us from a scam listing.
 *
 * The claims scroll left to right in a seamless loop (two copies of the list,
 * the track moving by exactly one copy's width). It pauses on hover or focus
 * so it can be read, and under prefers-reduced-motion it is the static,
 * swipeable bar it used to be. The report link stays still: a moving link is
 * hard to click.
 */
export function VerificationBar() {
  const { usdaLicence, base } = businessFacts();
  const claims = [
    // Named only once a real licence is on file. business-facts returns null
    // while the scaffolded number is in place; printing that would be an
    // unverifiable licence claim on every puppy page.
    ...(usdaLicence ? [`USDA Class A licensed · Lic. #${usdaLicence}`] : []),
    // Only claims that are true and checkable (an earlier version said
    // payments were "held in escrow", which they are not).
    "Delivered to all 50 states · never cargo",
    "Refundable deposit · balance at handover",
    "Meet the puppy and its mother on a live video call",
    base ? `Raised in our home in ${base}` : "Raised in our home, not a kennel block",
  ];

  const list = (hidden: boolean) => (
    <ul
      aria-hidden={hidden || undefined}
      className="flex shrink-0 items-center gap-x-10 pr-10 motion-reduce:gap-x-5 motion-reduce:pr-0 md:motion-reduce:gap-x-7"
    >
      {claims.map((claim) => (
        <li
          key={claim}
          className="flex shrink-0 items-center gap-1.5 whitespace-nowrap text-xs font-medium tracking-wide md:text-[13px]"
        >
          <ShieldCheck className="h-3.5 w-3.5 flex-shrink-0 text-sage" aria-hidden="true" />
          {claim}
        </li>
      ))}
    </ul>
  );

  return (
    <div className="bg-ink text-cream-50">
      <div className="flex items-center">
        {/* Soft fade at both edges so items glide in and out, not pop. */}
        <div className="group relative min-w-0 flex-1 overflow-hidden py-2.5 [mask-image:linear-gradient(to_right,transparent,#000_6%,#000_94%,transparent)] md:py-3 motion-reduce:overflow-x-auto motion-reduce:[mask-image:none] motion-reduce:[scrollbar-width:none] motion-reduce:[&::-webkit-scrollbar]:hidden">
          <div className="flex w-max animate-marquee-right group-hover:[animation-play-state:paused] group-focus-within:[animation-play-state:paused] motion-reduce:animate-none motion-reduce:pl-4 md:motion-reduce:pl-8">
            {list(false)}
            {/* The second copy exists only to make the loop seamless. */}
            <div className="flex motion-reduce:hidden">{list(true)}</div>
          </div>
        </div>
        <Link
          href="/contact?topic=fraud"
          className="relative z-10 shrink-0 whitespace-nowrap bg-ink py-2.5 pl-3 pr-4 text-xs font-semibold text-terracotta-light underline-offset-4 hover:underline md:py-3 md:pl-4 md:pr-8 md:text-[13px]"
        >
          <span className="sm:hidden">Report a listing →</span>
          <span className="hidden sm:inline">Report a suspicious listing →</span>
        </Link>
      </div>
    </div>
  );
}
