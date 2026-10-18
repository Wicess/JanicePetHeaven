import Link from "next/link";
import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { ArrowRight } from "lucide-react";
import { KENNEL } from "@/lib/kennel";
import { SITE, breadcrumbJsonLd } from "@/lib/seo";
import { BREED_PROGRAMS } from "@/lib/breed-programs";
import { faqJsonLd } from "@/lib/breed-faqs";
import { GUIDES, guideBySlug, type GuideBlock } from "@/lib/guides";
import { JsonLd } from "@/components/seo/json-ld";
import { Button } from "@/components/ui/button";

// Static: guides change only with a deploy.
export const dynamicParams = false;

interface PageProps {
  params: Promise<{ slug: string }>;
}

export function generateStaticParams() {
  return GUIDES.map((g) => ({ slug: g.slug }));
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { slug } = await params;
  const guide = guideBySlug(slug);
  if (!guide) return {};
  const url = `/guides/${guide.slug}`;
  return {
    title: { absolute: guide.metaTitle },
    description: guide.description,
    alternates: { canonical: url },
    openGraph: {
      title: guide.metaTitle,
      description: guide.description,
      url,
      type: "article",
      modifiedTime: guide.updated,
    },
    twitter: { title: guide.metaTitle, description: guide.description },
  };
}

const anchor = (heading: string) =>
  heading.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/(^-|-$)/g, "");

function Block({ block }: { block: GuideBlock }) {
  switch (block.type) {
    case "p":
      return <p className="leading-relaxed text-ink-soft">{block.text}</p>;
    case "ul":
      return (
        <ul className="list-disc space-y-2 pl-5 leading-relaxed text-ink-soft marker:text-terracotta">
          {block.items.map((i) => (
            <li key={i}>{i}</li>
          ))}
        </ul>
      );
    case "ol":
      return (
        <ol className="list-decimal space-y-2 pl-5 leading-relaxed text-ink-soft marker:font-mono marker:text-ink-muted">
          {block.items.map((i) => (
            <li key={i}>{i}</li>
          ))}
        </ol>
      );
    case "table":
      return (
        <div className="-mx-5 overflow-x-auto px-5 md:mx-0 md:px-0">
          <table className="w-full min-w-[32rem] border-collapse text-left text-sm">
            {block.caption ? <caption className="mb-2 text-left text-ink-muted">{block.caption}</caption> : null}
            <thead>
              <tr className="border-b-2 border-ink/80">
                {block.head.map((h, i) => (
                  <th key={i} scope="col" className="py-2.5 pr-4 align-bottom font-semibold text-ink">
                    {h}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {block.rows.map((row, r) => (
                <tr key={r} className="border-b border-cream-300">
                  {row.map((cell, c) =>
                    c === 0 ? (
                      <th key={c} scope="row" className="py-2.5 pr-4 align-top font-medium text-ink">
                        {cell}
                      </th>
                    ) : (
                      <td key={c} className="py-2.5 pr-4 align-top text-ink-soft">
                        {cell}
                      </td>
                    ),
                  )}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      );
    case "callout":
      return (
        <p className="border-l-2 border-terracotta bg-terracotta/[0.05] px-5 py-4 leading-relaxed text-ink">
          {block.text}
        </p>
      );
  }
}

export default async function GuidePage({ params }: PageProps) {
  const { slug } = await params;
  const guide = guideBySlug(slug);
  if (!guide) notFound();

  const url = `${SITE.url}/guides/${guide.slug}`;
  const breeds = BREED_PROGRAMS.filter((b) => guide.breeds.includes(b.slug));
  const related = guide.related
    .map((s) => guideBySlug(s))
    .filter((g) => g !== undefined);
  const updated = new Intl.DateTimeFormat("en-US", {
    month: "long",
    day: "numeric",
    year: "numeric",
  }).format(new Date(guide.updated));

  const articleLd = {
    "@context": "https://schema.org",
    "@type": "Article",
    "@id": `${url}#article`,
    headline: guide.question,
    description: guide.description,
    // The direct answer, flagged for voice and answer engines.
    abstract: guide.answer,
    url,
    mainEntityOfPage: url,
    datePublished: guide.updated,
    dateModified: guide.updated,
    inLanguage: SITE.language,
    articleSection: guide.category,
    about: breeds.map((b) => ({ "@type": "Thing", name: b.breed })),
    author: { "@id": `${SITE.url}/#organization` },
    publisher: { "@id": `${SITE.url}/#organization` },
    image: `${SITE.url}/opengraph-image`,
    speakable: {
      "@type": "SpeakableSpecification",
      cssSelector: ["#answer"],
    },
  };

  return (
    <main className="grain flex-1">
      <JsonLd
        id="guide"
        data={[
          articleLd,
          faqJsonLd(guide.faqs.map((f) => ({ question: f.q, answer: f.a }))),
          breadcrumbJsonLd([
            { name: "Home", url: SITE.url },
            { name: "Puppy guides", url: `${SITE.url}/guides` },
            { name: guide.question, url },
          ]),
        ]}
      />

      <article>
        <header className="border-b border-ink/10">
          <div className="container py-10 md:py-16">
            <nav aria-label="Breadcrumb" className="text-sm text-ink-muted">
              <Link href="/" className="hover:text-ink">Home</Link>
              <span className="mx-2" aria-hidden>/</span>
              <Link href="/guides" className="hover:text-ink">Guides</Link>
              <span className="mx-2" aria-hidden>/</span>
              <span>{guide.category}</span>
            </nav>
            <h1 className="mt-5 max-w-4xl font-display text-[clamp(2rem,5.5vw,4rem)] leading-[1] tracking-tight">
              {guide.question}
            </h1>

            {/* The answer, before anything else — the passage answer
                engines and featured snippets lift. */}
            <div className="mt-8 max-w-3xl rounded-3xl border border-ink/10 bg-cream-50 p-6 md:p-8">
              <p className="font-mono text-[10px] uppercase tracking-[0.2em] text-terracotta-dark">
                Short answer
              </p>
              <p id="answer" className="mt-3 text-lg leading-relaxed text-ink md:text-xl">
                {guide.answer}
              </p>
            </div>
            <p className="mt-5 text-sm text-ink-muted">
              Updated <time dateTime={guide.updated}>{updated}</time> · By the {KENNEL.name} breeding team
            </p>
          </div>
        </header>

        {/* grid-cols-1 / minmax(0,1fr) + min-w-0: a wide comparison table
            must scroll inside its column, not stretch the page on a phone. */}
        <div className="container grid grid-cols-1 gap-12 py-12 md:py-16 lg:grid-cols-[minmax(0,1fr)_17rem] lg:gap-16">
          <div className="min-w-0 max-w-3xl space-y-12">
            {guide.sections.map((section) => (
              <section key={section.heading} id={anchor(section.heading)} className="scroll-mt-24 space-y-5">
                <h2 className="font-display text-2xl tracking-tight md:text-3xl">{section.heading}</h2>
                {section.blocks.map((block, i) => (
                  <Block key={i} block={block} />
                ))}
              </section>
            ))}

            <section id="faq" className="scroll-mt-24">
              <h2 className="font-display text-2xl tracking-tight md:text-3xl">Common questions</h2>
              <dl className="mt-6 divide-y divide-cream-300 border-y border-cream-300">
                {guide.faqs.map((f) => (
                  <div key={f.q} className="py-5">
                    <dt className="font-display text-lg tracking-tight md:text-xl">{f.q}</dt>
                    <dd className="mt-2 leading-relaxed text-ink-soft">{f.a}</dd>
                  </div>
                ))}
              </dl>
            </section>
          </div>

          <aside className="space-y-8 lg:sticky lg:top-28 lg:h-fit">
            <nav aria-label="On this page" className="hidden lg:block">
              <p className="font-mono text-[10px] uppercase tracking-[0.2em] text-ink-muted">On this page</p>
              <ul className="mt-3 space-y-2 text-sm">
                {guide.sections.map((s) => (
                  <li key={s.heading}>
                    <a href={`#${anchor(s.heading)}`} className="text-ink-soft hover:text-ink">
                      {s.heading}
                    </a>
                  </li>
                ))}
                <li>
                  <a href="#faq" className="text-ink-soft hover:text-ink">Common questions</a>
                </li>
              </ul>
            </nav>

            {breeds.length > 0 ? (
              <div className="rounded-3xl bg-ink p-6 text-cream-50">
                <p className="font-display text-xl tracking-tight">Looking for a puppy?</p>
                <p className="mt-2 text-sm text-cream-50/75">
                  Health-tested parents, delivered to all 50 states.
                </p>
                <ul className="mt-4 space-y-2">
                  {breeds.map((b) => (
                    <li key={b.slug}>
                      <Link
                        href={`/breeds/${b.slug}`}
                        className="inline-flex items-center gap-1.5 text-sm font-medium text-cream-50 underline-offset-4 hover:underline"
                      >
                        {b.breed} puppies for sale <ArrowRight className="h-3.5 w-3.5" />
                      </Link>
                    </li>
                  ))}
                </ul>
              </div>
            ) : null}
          </aside>
        </div>
      </article>

      {related.length > 0 ? (
        <section className="border-t border-ink/10 bg-cream-50">
          <div className="container py-12 md:py-16">
            <h2 className="font-display text-2xl tracking-tight md:text-3xl">Read next</h2>
            <ul className="mt-6 grid gap-4 md:grid-cols-3">
              {related.map((g) => (
                <li key={g.slug}>
                  <Link
                    href={`/guides/${g.slug}`}
                    className="flex h-full flex-col rounded-3xl border border-ink/10 bg-cream-100 p-6 transition hover:border-ink/30"
                  >
                    <span className="font-mono text-[10px] uppercase tracking-[0.2em] text-ink-muted">{g.category}</span>
                    <span className="mt-2 font-display text-xl tracking-tight">{g.question}</span>
                  </Link>
                </li>
              ))}
            </ul>
            <div className="mt-8">
              <Link href="/adopt">
                <Button size="lg">See puppies available now</Button>
              </Link>
            </div>
          </div>
        </section>
      ) : null}
    </main>
  );
}
