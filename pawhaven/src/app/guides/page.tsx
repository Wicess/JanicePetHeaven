import Link from "next/link";
import type { Metadata } from "next";
import { ArrowRight } from "lucide-react";
import { SITE, breadcrumbJsonLd } from "@/lib/seo";
import { GUIDES, GUIDE_CATEGORIES } from "@/lib/guides";
import { JsonLd } from "@/components/seo/json-ld";

const TITLE = "Puppy Buying Guides: Costs, Breeds, Health & Delivery";
const DESCRIPTION =
  "Straight answers before you buy a French Bulldog, Cavapoo, Poodle or Dachshund puppy: prices, breed comparisons, health testing, scams and delivery.";

export const metadata: Metadata = {
  title: { absolute: TITLE },
  description: DESCRIPTION,
  alternates: { canonical: "/guides" },
  openGraph: { title: TITLE, description: DESCRIPTION, url: "/guides", type: "website", images: ["/opengraph-image"] },
};

/**
 * Every guide, grouped, with its short answer printed under the question.
 * One page that answers fifteen questions outright is both a strong hub for
 * internal links and a page an answer engine can quote from directly.
 */
export default function GuidesIndexPage() {
  const itemList = {
    "@context": "https://schema.org",
    "@type": "ItemList",
    name: "Puppy buying guides",
    itemListElement: GUIDES.map((g, i) => ({
      "@type": "ListItem",
      position: i + 1,
      name: g.question,
      url: `${SITE.url}/guides/${g.slug}`,
    })),
  };

  return (
    <main className="grain flex-1">
      <JsonLd
        id="guides"
        data={[
          itemList,
          breadcrumbJsonLd([
            { name: "Home", url: SITE.url },
            { name: "Puppy guides", url: `${SITE.url}/guides` },
          ]),
        ]}
      />

      <header className="border-b border-ink/10">
        <div className="container py-10 md:py-16">
          <h1 className="max-w-4xl font-display text-[clamp(2rem,6vw,4.5rem)] leading-[0.98] tracking-tight">
            Puppy buying guides
          </h1>
          <p className="mt-5 max-w-3xl text-lg leading-relaxed text-ink-soft">
            The questions buyers ask us most, answered straight: what French
            Bulldogs, Cavapoos, Poodles and Dachshunds really cost, how the breeds compare,
            which health tests matter, how to avoid scams and how delivery
            works.
          </p>
          <nav aria-label="Guide topics" className="mt-6 flex flex-wrap gap-2">
            {GUIDE_CATEGORIES.map((c) => (
              <a
                key={c}
                href={`#${c.toLowerCase().replace(/\s+/g, "-")}`}
                className="rounded-full border border-ink/15 px-4 py-2 text-sm font-medium text-ink-soft transition hover:border-ink hover:text-ink"
              >
                {c}
              </a>
            ))}
          </nav>
        </div>
      </header>

      <div className="container space-y-14 py-12 md:py-16">
        {GUIDE_CATEGORIES.map((category) => {
          const guides = GUIDES.filter((g) => g.category === category);
          if (guides.length === 0) return null;
          return (
            <section
              key={category}
              id={category.toLowerCase().replace(/\s+/g, "-")}
              className="scroll-mt-24"
            >
              <h2 className="font-display text-3xl tracking-tight md:text-4xl">{category}</h2>
              <ul className="mt-6 grid gap-4 lg:grid-cols-2">
                {guides.map((g) => (
                  <li key={g.slug}>
                    <Link
                      href={`/guides/${g.slug}`}
                      className="group flex h-full flex-col rounded-3xl border border-ink/10 bg-cream-50 p-6 transition hover:border-ink/30 md:p-7"
                    >
                      <h3 className="font-display text-xl tracking-tight md:text-2xl">{g.question}</h3>
                      <p className="mt-3 flex-1 text-sm leading-relaxed text-ink-soft">{g.answer}</p>
                      <span className="mt-4 inline-flex items-center gap-1 text-sm font-medium text-terracotta-dark">
                        Read the full guide
                        <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5" />
                      </span>
                    </Link>
                  </li>
                ))}
              </ul>
            </section>
          );
        })}
      </div>
    </main>
  );
}
