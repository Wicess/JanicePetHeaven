import { Check } from "lucide-react";
import { KENNEL } from "@/lib/kennel";

/**
 * What the fee covers, and how money is actually taken.
 *
 * These two were stacked inside the narrow reserve rail, where the payment
 * warning in particular read as small print. They are the two blocks that
 * separate this listing from a scam one regardless of the price, so they get
 * their own band and equal weight.
 *
 * The figure itself still is not published — it arrives in the requested pack,
 * which is what makes the enquiry the gate. What stays on the page is the
 * *shape* of the cost: what is included, that nothing is added later, and
 * which channels we will never ask for.
 */

const INCLUDED = [
  "Full vet exam and written health report",
  "Vaccinations and deworming to date",
  "Microchip, registered and transferred to you",
  "Health and genetic guarantees in writing",
  "Lifetime take-back, at any age",
];

export function PuppyTrustCards({ petName }: { petName: string }) {
  return (
    <div className="grid gap-4 lg:grid-cols-2">
      <div className="rounded-[1.5rem] border border-ink/10 bg-cream-50 p-7 md:p-8">
        <div className="flex flex-wrap items-baseline justify-between gap-3">
          <h2 className="font-display text-2xl tracking-tight md:text-3xl">
            What&rsquo;s included
          </h2>
          <span className="font-mono text-[10px] uppercase tracking-[0.18em] text-sage-dark">
            No hidden fees
          </span>
        </div>

        <ul className="mt-6 space-y-3 text-sm">
          {INCLUDED.map((item) => (
            <li key={item} className="flex items-start gap-2.5">
              <Check
                aria-hidden
                className="mt-0.5 h-4 w-4 flex-shrink-0 text-sage-dark"
              />
              <span className="text-ink-soft">{item}</span>
            </li>
          ))}
        </ul>

        <p className="mt-6 border-t border-ink/10 pt-5 text-sm leading-relaxed text-ink-muted">
          {petName}&rsquo;s price, the deposit and every optional cost are set
          out in full in the information pack — request it and it reaches your
          inbox in a couple of minutes. Nothing is added later.
        </p>
      </div>

      {/* Naming the exact channels is what makes this useful rather than
          reassuring noise. */}
      <div className="rounded-[1.5rem] bg-ink p-7 text-cream-50 md:p-8">
        <div className="flex flex-wrap items-baseline justify-between gap-3">
          <h2 className="font-display text-2xl tracking-tight md:text-3xl">
            How we take payment
          </h2>
          <span className="font-mono text-[10px] uppercase tracking-[0.18em] text-terracotta-light">
            Read this
          </span>
        </div>

        {/* Must match how deposits really move (lib/payment-safety.ts):
            this card used to promise a card checkout and escrow that do
            not exist. */}
        <p className="mt-6 leading-relaxed text-cream-50/80">
          Bank transfer, Zelle or cheque only — to the account named in a
          reservation email from @{KENNEL.domain}, and we confirm the details
          with you by phone before you send anything.
        </p>

        <p className="mt-5 border-t border-white/15 pt-5 leading-relaxed">
          We never ask for Cash App, Venmo, gift cards or crypto, and never
          change payment details by text or social media.{" "}
          <span className="text-terracotta-light">
            If anyone claiming to be us does — it is not us.
          </span>
        </p>
      </div>
    </div>
  );
}
