import Link from "next/link";
import { ArrowRight, Plus } from "lucide-react";
import { getHomeFaq } from "@/lib/faq";

/**
 * The questions buyers ask before anything else, answered on the homepage.
 *
 * Plain, visible Q&A is what AI answers and featured snippets quote, so the
 * answers are real text in the HTML (inside <details>, which crawlers read
 * whether open or closed). The FAQPage schema stays on /faq only, so the
 * same questions are not marked up on two URLs.
 */
export function HomeFaq() {
  return (
    <section
      aria-labelledby="home-faq-heading"
      className="border-t border-ink/10 bg-cream-100"
    >
      <div className="container grid gap-8 py-12 md:py-16 lg:grid-cols-[0.8fr_1.2fr] lg:gap-16 lg:py-20">
        <div className="lg:sticky lg:top-28 lg:self-start">
          <span className="inline-flex items-center gap-2 font-mono text-[10px] uppercase tracking-[0.22em] text-ink-muted">
            <span className="h-px w-6 bg-terracotta-dark/60" />
            Before you buy
          </span>
          <h2
            id="home-faq-heading"
            className="mt-2.5 font-display text-3xl leading-[1.02] tracking-tight sm:text-4xl md:text-5xl"
          >
            Questions buyers ask us first.
          </h2>
          <p className="mt-4 max-w-md text-[15px] leading-relaxed text-ink-muted md:text-base">
            Straight answers on buying, delivery and health. Prices are in each
            puppy&apos;s information pack.
          </p>
          <Link
            href="/faq"
            className="mt-5 inline-flex min-h-11 items-center gap-1.5 text-sm font-medium text-ink underline-offset-4 hover:underline"
          >
            Read every question
            <ArrowRight className="h-4 w-4" />
          </Link>
        </div>

        <ul className="divide-y divide-ink/10 overflow-hidden rounded-[1.5rem] border border-ink/10 bg-cream-50">
          {getHomeFaq().map((item, i) => (
            <li key={item.q}>
              <details
                // First answer open so the section reads as content, not a
                // wall of collapsed rows.
                open={i === 0}
                className="group"
              >
                <summary className="flex min-h-14 cursor-pointer list-none items-center justify-between gap-4 px-5 py-4 transition-colors hover:bg-cream-100/60 sm:px-6 sm:py-5 [&::-webkit-details-marker]:hidden">
                  <h3 className="font-display text-lg leading-snug tracking-tight sm:text-xl">
                    {item.q}
                  </h3>
                  <span
                    aria-hidden
                    className="grid h-8 w-8 flex-shrink-0 place-items-center rounded-full bg-cream-200 text-ink transition-transform duration-300 group-open:rotate-45"
                  >
                    <Plus className="h-4 w-4" />
                  </span>
                </summary>
                <p className="px-5 pb-5 text-[15px] leading-relaxed text-ink-muted sm:px-6 sm:pb-6">
                  {item.a}
                </p>
              </details>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
