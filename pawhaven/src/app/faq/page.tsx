import Link from "next/link";
import type { Metadata } from "next";
import { PageHero } from "@/components/marketing/page-hero";
import { Button } from "@/components/ui/button";
import { JsonLd } from "@/components/seo/json-ld";

export const metadata: Metadata = {
  title: "Frequently asked questions",
  description:
    "Dog adoption FAQ for U.S. adopters — fees, application timing, returns, home checks, and post-adoption support.",
};

interface FaqGroup {
  title: string;
  questions: { q: string; a: string }[];
}

const FAQ: FaqGroup[] = [
  {
    title: "Applying & timing",
    questions: [
      {
        q: "How long does the application take?",
        a: "Most people finish the form in under 10 minutes. Your answers save automatically, so you can come back if life interrupts.",
      },
      {
        q: "How long until I hear back?",
        a: "We aim to respond within 2 business days. Approved applicants are scheduled for a meet-and-greet within a week.",
      },
      {
        q: "Can I apply for more than one dog?",
        a: "Yes. We'd rather you apply for the dogs you're truly excited about and let us help match.",
      },
      {
        q: "What happens if I'm declined?",
        a: "We'll send a real explanation, not a form letter. In many cases the right next step is a different dog — sometimes the timing or fit just isn't right for the one you applied for.",
      },
    ],
  },
  {
    title: "Fees & coverage",
    questions: [
      {
        q: "What's included in the adoption fee?",
        a: "Spay/neuter surgery, all core vaccines, deworming, microchip and registration, a basic vet exam, and any treatment needed during their time in our care.",
      },
      {
        q: "Is the fee tax-deductible?",
        a: "The portion of the fee that exceeds the fair market value of services received may be tax-deductible. We provide a receipt; consult your tax advisor for specifics.",
      },
      {
        q: "Do you offer payment plans?",
        a: "Reach out — we work with adopters case-by-case when finances are tight.",
      },
    ],
  },
  {
    title: "Home checks & contracts",
    questions: [
      {
        q: "Do you do home visits?",
        a: "We sometimes ask for a video tour or in-person visit if a dog has special requirements. Most adoptions don't require it.",
      },
      {
        q: "Is there a contract?",
        a: "Yes. The agreement covers humane care, returning the dog to us if you can't keep them, and our follow-up check-ins.",
      },
      {
        q: "What if it doesn't work out?",
        a: "Bring the dog back. No fee, no judgment. We'd much rather find the right fit on the second try than lose track of one of our dogs.",
      },
    ],
  },
  {
    title: "After adoption",
    questions: [
      {
        q: "Will you check in after I take the dog home?",
        a: "Yes — at three days, three weeks, and three months. Quick forms, just to see how it's going. We're also available between if you need us.",
      },
      {
        q: "Do you offer training help?",
        a: "We have a small list of trainers we trust and a written guide for the most common transition issues. We'll point you to both at adoption.",
      },
    ],
  },
];

export default function FaqPage() {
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
      <JsonLd data={jsonLd} id="faq" />
      <PageHero
        eyebrow="FAQ"
        title="Questions, with"
        accent="straight answers."
        description="Adoption fees, timing, returns, and what happens if it doesn't work out. Don't see your question? Contact us."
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
