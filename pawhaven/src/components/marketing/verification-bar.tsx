import Link from "next/link";
import { ShieldCheck } from "lucide-react";
import { KENNEL } from "@/lib/kennel";

/**
 * The first thing on a puppy page, before the photos.
 *
 * Buyers arrive suspicious — pet scams are roughly a quarter of all online
 * shopping fraud reported to the BBB, and over half start on a site found
 * through search. Leading with verifiable credentials rather than a cute
 * photo is the single cheapest thing that separates us from a scam listing.
 */
export function VerificationBar() {
  const claims = [
    `USDA Class A licensed · Lic. #${KENNEL.usdaLicence}`,
    // Only claims that are true and checkable (an earlier version said
    // payments were "held in escrow", which they are not).
    "Delivered to all 50 states · never cargo",
    "Refundable deposit · balance at handover",
  ];

  return (
    <div className="bg-ink text-cream-50">
      {/* Below md it is one swipeable line rather than four stacked ones —
          it was pushing every page's content ~120px down on a phone. */}
      <div className="container flex items-center gap-x-8 gap-y-2 overflow-x-auto py-2.5 [scrollbar-width:none] md:flex-wrap md:justify-between md:overflow-visible md:py-3 [&::-webkit-scrollbar]:hidden">
        <ul className="flex shrink-0 items-center gap-x-5 gap-y-1 md:flex-wrap md:gap-x-7">
          {claims.map((claim) => (
            <li
              key={claim}
              className="flex shrink-0 items-center gap-1.5 whitespace-nowrap text-xs font-medium tracking-wide md:text-[13px]"
            >
              <ShieldCheck className="h-3.5 w-3.5 flex-shrink-0 text-sage" />
              {claim}
            </li>
          ))}
        </ul>
        <Link
          href="/contact?topic=fraud"
          className="shrink-0 whitespace-nowrap text-xs font-semibold text-terracotta-light md:text-[13px] underline-offset-4 hover:underline"
        >
          Report a suspicious listing →
        </Link>
      </div>
    </div>
  );
}
