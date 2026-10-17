import Link from "next/link";
import type { Metadata } from "next";
import { PageHero } from "@/components/marketing/page-hero";
import { Button } from "@/components/ui/button";
import { JsonLd } from "@/components/seo/json-ld";
import { getFaq } from "@/lib/faq";
import { getBreedStats } from "@/lib/breed-stats";
import { SITE, breadcrumbJsonLd } from "@/lib/seo";

export const metadata: Metadata = {
  title: "Puppy buying FAQ — prices, health guarantee, delivery",
  description:
    "Before you buy a puppy: what the price includes, the health guarantee, refundable deposits, delivery to your state, and how to verify a breeder.",
  alternates: { canonical: "/faq" },
};

// The price answer quotes live ranges; refreshed hourly.
export const revalidate = 3600;

export default async function FaqPage() {
  const FAQ = getFaq(await getBreedStats());
  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: FAQ.flatMap((g) =>
      g.questions.map((q) => ({
        "@type": "Question",
        name: q.q,
        acceptedAnswer: {
          "@type": "Answer",
          text: q.a,
        },
      })),
    ),
  };

  return (
    <main className="grain flex-1">
      <JsonLd
        id="faq"
        data={[
          jsonLd,
          breadcrumbJsonLd([
            { name: "Home", url: SITE.url },
            { name: "FAQ", url: `${SITE.url}/faq` },
          ]),
        ]}
      />
      <PageHero
        eyebrow="FAQ"
        title="Buying a puppy: questions, with"
        accent="straight answers."
        description="Buying a puppy from us: price, deposits, health guarantees, delivery to your state, and how to verify any breeder. Don't see your question? Contact us."
      />

      <section className="container py-14 md:py-20">
        <div className="mx-auto max-w-3xl space-y-14">
          {FAQ.map((group) => (
            <div key={group.title}>
              <h2 className="font-display text-3xl tracking-tight md:text-4xl">
                {group.title}
              </h2>
              <ul className="mt-6 divide-y divide-ink/10 rounded-3xl border border-ink/10 bg-cream-50">
                {group.questions.map((item) => (
                  <li key={item.q}>
                    <details className="group p-6 [&[open]>summary>span:last-child]:rotate-45">
                      <summary className="flex cursor-pointer list-none items-center justify-between gap-4">
                        <span className="font-display text-xl tracking-tight">
                          {item.q}
                        </span>
                        <span
                          aria-hidden
                          className="grid h-8 w-8 flex-shrink-0 place-items-center rounded-full bg-cream-200 text-ink transition-transform"
                        >
                          +
                        </span>
                      </summary>
                      <p className="mt-4 leading-relaxed text-ink-muted">
                        {item.a}
                      </p>
                    </details>
                  </li>
                ))}
              </ul>
            </div>
          ))}

          <div className="rounded-[2rem] border border-ink/10 bg-cream-50 p-10 text-center md:p-12">
            <h2 className="font-display text-3xl tracking-tight md:text-4xl">
              Still wondering?
            </h2>
            <p className="mx-auto mt-3 max-w-md text-ink-muted">
              Email us — a real person reads every message and replies within
              a couple of business days.
            </p>
            <Link href="/contact" className="mt-6 inline-block">
              <Button size="lg">Contact us</Button>
            </Link>
          </div>
        </div>
      </section>
    </main>
  );
}
