import { Check } from "lucide-react";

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
    <div className="mx-auto max-w-2xl">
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
          The price shown above is the price — {petName}&rsquo;s information
          pack confirms it with the deposit and the delivery quote for your
          address. Nothing is added later.
        </p>
      </div>
    </div>
  );
}
