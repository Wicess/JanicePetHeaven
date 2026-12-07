import Link from "next/link";
import type { Metadata } from "next";
import { db } from "@/lib/db";
import { KENNEL } from "@/lib/kennel";
import { DEPOSIT_PERCENT, DEPOSIT_REFUND_DAYS } from "@/lib/pricing";
import { PAYMENT_METHODS_LINE } from "@/lib/payment-safety";
import { SITE, breadcrumbJsonLd } from "@/lib/seo";
import { faqJsonLd, type Faq } from "@/lib/breed-faqs";
import { getBreedStats } from "@/lib/breed-stats";
import { fromPrice, overall, raisedIn } from "@/lib/seo-copy";
import { fitSentences } from "@/lib/puppy-look";
import { toPetCardData } from "@/lib/pet-card-data";
import { JsonLd } from "@/components/seo/json-ld";
import { PetCard } from "@/components/marketing/pet-card";
import { VerificationBar } from "@/components/marketing/verification-bar";
import { Button } from "@/components/ui/button";

/*
  Seasonal page for "christmas puppies for sale" and "can you get a puppy for
  christmas" (2026-11-04 keyword map; demand peaks in November–December).
  Every number is read live from the catalogue, and the page promises no
  go-home date: the date for each puppy is in its information pack.
*/
// Cached and rebuilt at most every 5 minutes; admin edits revalidate it at once.
export const revalidate = 300;

const TITLE = "Christmas Puppies for Sale · Reserve for the Holidays";
const PATH = "/christmas-puppies-for-sale";
/** About 8 weeks, the age most puppies go home. */
const GO_HOME_MONTHS = 2;

export async function generateMetadata(): Promise<Metadata> {
  const all = overall(await getBreedStats());
  const from = fromPrice(all);
  const description = fitSentences([
    `French Bulldog, Cavapoo and Mini Poodle puppies for Christmas${all ? `: ${all.count} listed${from ? ` ${from}` : ""}` : ""}.`,
    "See who is closest to going home, how holiday delivery works, and how to reserve for after the 25th.",
  ]);
  return {
    title: { absolute: TITLE },
    description,
    alternates: { canonical: PATH },
    openGraph: { title: TITLE, description, url: PATH, type: "website", images: ["/opengraph-image"] },
  };
}

function christmasFaqs(): Faq[] {
  return [
    {
      question: "Can you get a puppy for Christmas?",
      answer:
        "Yes, if the puppy is old enough and you have planned for it. Most puppies go home at about 8 weeks. The busiest days of the holidays are hard on a new puppy, so many families bring theirs home a few days before Christmas or just after, when the house is calmer.",
    },
    {
      question: "Can I reserve a puppy now and bring it home after Christmas?",
      answer:
        `Yes. A ${DEPOSIT_PERCENT}% down payment holds the puppy (or you can pay in full), comes off its price and is refundable within ${DEPOSIT_REFUND_DAYS} days. ` +
        `Many families reserve now, put a photo of the puppy under the tree, and bring the puppy home once the holidays are over.`,
    },
    {
      question: "Do you deliver puppies over the holidays?",
      answer:
        `Yes. Within about ${KENNEL.delivery.groundMaxMiles} miles a member of our team drives the puppy to your door; further away a flight nanny flies with the puppy in the cabin. ` +
        `Holiday flights book up early, so the sooner you reserve, the more delivery dates we can offer. We never ship puppies as cargo.`,
    },
    {
      question: "Is a puppy a good Christmas present?",
      answer:
        "Only for someone who has chosen to have a dog and is ready for the next 12-17 years of it. A puppy should never be a surprise. If it is a family gift, involve everyone in choosing, and plan who will be home in the first weeks.",
    },
    {
      question: "How do I avoid Christmas puppy scams?",
      answer:
        `Scams rise every December. See the puppy and its mother on a live video call, get a written contract, and confirm payment details by phone. ${PAYMENT_METHODS_LINE}`,
    },
  ];
}

export default async function ChristmasPuppiesPage() {
  const [pets, stats] = await Promise.all([
    db.pet.findMany({
      where: { status: "AVAILABLE" },
      include: { media: { orderBy: { sortOrder: "asc" } } },
      // Oldest first: the puppies closest to going home.
      orderBy: [{ ageMonths: { sort: "desc", nulls: "last" } }, { createdAt: "desc" }],
      take: 8,
    }),
    getBreedStats(),
  ]);
  const all = overall(stats);
  const readyAge = await db.pet.count({ where: { status: "AVAILABLE", ageMonths: { gte: GO_HOME_MONTHS } } });
  const faqs = christmasFaqs();

  return (
    <main className="grain flex-1">
      <JsonLd
        id="christmas"
        data={[
          faqJsonLd(faqs),
          breadcrumbJsonLd([
            { name: "Home", url: SITE.url },
            { name: "Christmas puppies for sale", url: `${SITE.url}${PATH}` },
          ]),
        ]}
      />
      <VerificationBar />

      <header className="border-b border-ink/10">
        <div className="container py-10 md:py-16">
          <p className="font-mono text-[11px] uppercase tracking-[0.2em] text-ink-muted">Holiday season</p>
          <h1 className="mt-3 max-w-4xl font-display text-[clamp(2rem,6vw,4.5rem)] leading-[0.98] tracking-tight">
            Christmas puppies for sale
          </h1>
          <p className="mt-6 max-w-3xl text-lg leading-relaxed text-ink-soft">
            {all ? (
              <>
                We have {all.count} French Bulldog, Cavapoo and Poodle puppies listed right now
                {readyAge > 0 ? <>, and {readyAge} of them are already about 8 weeks or older, the age most puppies go home</> : null}.{" "}
              </>
            ) : null}
            Each puppy is raised{raisedIn()} and delivered to your door in any of the 50 states. The exact go-home date
            for each puppy is in its information pack. If yours is ready after the 25th, reserve now and bring them home
            once the holidays are over.
          </p>
          <div className="mt-8 flex flex-wrap gap-3">
            <Link href="/adopt">
              <Button size="lg">See all available puppies</Button>
            </Link>
            <Link href="/apply">
              <Button variant="outline" size="lg">Reserve a puppy</Button>
            </Link>
          </div>
        </div>
      </header>

      {pets.length > 0 ? (
        <section className="border-b border-ink/10">
          <div className="container py-12 md:py-16">
            <div className="flex items-baseline justify-between gap-4">
              <h2 className="font-display text-2xl tracking-tight md:text-3xl">Closest to going home</h2>
              <Link href="/adopt" className="text-sm font-medium text-terracotta-dark underline-offset-4 hover:underline">
                See all →
              </Link>
            </div>
            <ul className="mt-8 grid grid-cols-2 gap-3 sm:gap-4 md:grid-cols-4 md:gap-6">
              {pets.map((pet) => (
                <li key={pet.slug}>
                  <PetCard pet={toPetCardData(pet)} />
                </li>
              ))}
            </ul>
          </div>
        </section>
      ) : null}

      <section>
        <div className="container grid gap-10 py-12 md:grid-cols-[minmax(0,1fr)_minmax(0,2fr)] md:py-16">
          <div>
            <h2 className="font-display text-2xl tracking-tight md:text-3xl">A puppy for Christmas: what to know</h2>
            <p className="mt-4 text-ink-soft">
              Read our{" "}
              <Link href="/guides/how-flight-nanny-puppy-delivery-works" className="text-terracotta-dark underline underline-offset-4">
                guide to flight nanny delivery
              </Link>{" "}
              and{" "}
              <Link href="/guides/how-to-avoid-puppy-scams" className="text-terracotta-dark underline underline-offset-4">
                how to avoid puppy scams
              </Link>{" "}
              before you pay anyone.
            </p>
          </div>
          <dl className="divide-y divide-cream-300 border-y border-cream-300">
            {faqs.map((f) => (
              <div key={f.question} className="py-5">
                <dt className="font-display text-lg tracking-tight">{f.question}</dt>
                <dd className="mt-2 leading-relaxed text-ink-soft">{f.answer}</dd>
              </div>
            ))}
          </dl>
        </div>
      </section>
    </main>
  );
}
