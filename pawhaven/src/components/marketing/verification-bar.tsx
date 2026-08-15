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
    "Identity-verified breeder",
    "Payments held in escrow until pickup",
  ];

  return (
    <div className="bg-ink text-cream-50">
      <div className="container flex flex-wrap items-center justify-between gap-x-8 gap-y-2 py-3">
        <ul className="flex flex-wrap items-center gap-x-7 gap-y-1">
          {claims.map((claim) => (
            <li
              key={claim}
              className="flex items-center gap-1.5 text-[13px] font-medium tracking-wide"
            >
              <ShieldCheck className="h-3.5 w-3.5 flex-shrink-0 text-sage" />
              {claim}
            </li>
          ))}
        </ul>
        <Link
          href="/contact?topic=fraud"
          className="text-[13px] font-semibold text-terracotta-light underline-offset-4 hover:underline"
        >
          Report a suspicious listing →
        </Link>
      </div>
    </div>
  );
}
