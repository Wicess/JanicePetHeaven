import Link from "next/link";
import { ArrowRight, ShieldCheck } from "lucide-react";
import type { BreedProgramMeta } from "@/lib/breed-programs";
import type { Faq } from "@/lib/breed-faqs";

/**
 * The breed knowledge every puppy page needs, from the breed program data:
 * the parents' health tests, the honest "before you reserve" list, and the
 * buyer questions for this breed.
 *
 * Puppy pages were ~60 words (name, a one-line bio, a spec grid) — thin
 * product pages for search, and nothing for an AI answer to quote. This is
 * real, per-breed content, worded around the puppy so it is not boilerplate.
 * No FAQPage schema here: the same questions are marked up once, on the
 * breed hub, rather than on every puppy.
 */
export function PuppyBreedFacts({
  petName,
  program,
  faqs,
}: {
  petName: string;
  program: BreedProgramMeta;
  faqs: Faq[];
}) {
  return (
    <section
      aria-labelledby="breed-facts"
      className="border-t border-ink/10"
    >
      <div className="container grid gap-10 py-14 md:py-20 lg:grid-cols-[1fr_1.1fr] lg:gap-16">
        <div>
          <span className="inline-flex items-center gap-2 font-mono text-[10px] uppercase tracking-[0.22em] text-ink-muted sm:text-[11px]">
            <span className="h-px w-6 bg-terracotta-dark/60" />
            About the {program.breed}
          </span>
          <h2
            id="breed-facts"
            className="mt-3 font-display text-3xl leading-tight tracking-tight md:text-4xl"
          >
            Is a {program.breed} right for you?
          </h2>
          <p className="mt-4 text-[15px] leading-relaxed text-ink-muted md:text-base">
            {program.tagline} Before you reserve {petName}, here is what
            living with a {program.breed} actually takes.
          </p>

          <div className="mt-8 rounded-[1.5rem] border border-ink/10 bg-cream-50 p-6">
            <h3 className="flex items-center gap-2 font-display text-xl tracking-tight">
              <ShieldCheck className="h-5 w-5 text-teal-dark" />
              {petName}&rsquo;s parents were tested for
            </h3>
            <ul className="mt-4 flex flex-wrap gap-2">
              {program.parentHealthTests.map((t) => (
                <li
                  key={t}
                  className="rounded-full bg-cream-200 px-3 py-1.5 text-sm text-ink-soft"
                >
                  {t}
                </li>
              ))}
            </ul>
            <p className="mt-4 text-sm text-ink-muted">
              Results come from the testing body, not from us, and are in{" "}
              {petName}&rsquo;s information pack.
            </p>
          </div>

          {program.realityCheck.length > 0 ? (
            <div className="mt-8">
              <h3 className="font-display text-xl tracking-tight">
                The honest list
              </h3>
              <dl className="mt-4 space-y-4">
                {program.realityCheck.map((r) => (
                  <div key={r.title}>
                    <dt className="font-medium">{r.title}</dt>
                    <dd className="mt-1 text-[15px] leading-relaxed text-ink-muted">
                      {r.body}
                    </dd>
                  </div>
                ))}
              </dl>
            </div>
          ) : null}
        </div>

        <div>
          <h3 className="font-display text-2xl tracking-tight">
            {program.breed} questions, answered
          </h3>
          <ul className="mt-5 divide-y divide-ink/10 overflow-hidden rounded-[1.5rem] border border-ink/10 bg-cream-50">
            {faqs.map((f, i) => (
              <li key={f.question}>
                <details open={i === 0} className="group">
                  <summary className="flex min-h-14 cursor-pointer list-none items-center justify-between gap-4 px-5 py-4 [&::-webkit-details-marker]:hidden">
                    <span className="font-medium leading-snug">{f.question}</span>
                    <span
                      aria-hidden
                      className="grid h-7 w-7 flex-shrink-0 place-items-center rounded-full bg-cream-200 transition-transform group-open:rotate-45"
                    >
                      +
                    </span>
                  </summary>
                  <p className="px-5 pb-5 text-[15px] leading-relaxed text-ink-muted">
                    {f.answer}
                  </p>
                </details>
              </li>
            ))}
          </ul>
          <Link
            href={`/breeds/${program.slug}`}
            className="mt-5 inline-flex min-h-11 items-center gap-1.5 text-sm font-medium underline-offset-4 hover:underline"
          >
            Everything about our {program.breed} program
            <ArrowRight className="h-4 w-4" />
          </Link>
        </div>
      </div>
    </section>
  );
}
