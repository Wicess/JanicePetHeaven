import Link from "next/link";
import type { Metadata } from "next";
import { KENNEL } from "@/lib/kennel";
import { FileText } from "lucide-react";
import { PageHero } from "@/components/marketing/page-hero";
import { getSiteUrls, type SiteSection, type SiteUrl } from "@/lib/site-urls";

export const metadata: Metadata = {
  title: `${KENNEL.name} Site Map: Every Puppy, Breed, State & Guide`,
  description:
    "Every page on the site in one place: puppies for sale, breeds, delivery by state, buyer guides and more.",
  alternates: { canonical: "/site-map" },
};

// Same hourly rebuild as /sitemap.xml; admin saves refresh it immediately.
export const revalidate = 3600;

const ORDER: SiteSection[] = [
  "Main pages",
  "Breeds",
  "Puppies for sale",
  "Delivery by state",
  "Buyer guides",
  "Journal",
  "Shop",
  "Puppies gone home",
  "Legal",
];

/**
 * The human-readable sitemap. Same list as /sitemap.xml and /urls.txt
 * (lib/site-urls.ts), so it can never drift from what search engines see.
 * It is also a flat internal-linking hub: every page is one click from here.
 */
export default async function SiteMapPage() {
  const urls = await getSiteUrls();
  const bySection = new Map<SiteSection, SiteUrl[]>();
  for (const u of urls) {
    bySection.set(u.section, [...(bySection.get(u.section) ?? []), u]);
  }

  return (
    <main className="grain flex-1">
      <PageHero
        eyebrow="Site map"
        title="Every page,"
        accent="in one place."
        description={`${urls.length} pages, updated automatically as puppies are listed and homed.`}
      />

      <section className="container py-12 md:py-16">
        <p className="flex flex-wrap items-center gap-x-4 gap-y-2 text-sm text-ink-muted">
          <FileText className="h-4 w-4" />
          Also as files:
          <a href="/sitemap.xml" className="font-medium text-ink underline-offset-4 hover:underline">
            sitemap.xml
          </a>
          <a href="/urls.txt" className="font-medium text-ink underline-offset-4 hover:underline">
            urls.txt
          </a>
        </p>

        <div className="mt-10 grid gap-x-10 gap-y-12 sm:grid-cols-2 lg:grid-cols-3">
          {ORDER.filter((s) => bySection.get(s)?.length).map((section) => {
            const items = bySection.get(section)!;
            return (
              <section key={section} aria-labelledby={`sm-${section}`}>
                <h2
                  id={`sm-${section}`}
                  className="flex items-baseline justify-between gap-3 border-b border-ink/10 pb-3 font-display text-2xl tracking-tight"
                >
                  {section}
                  <span className="font-mono text-xs text-ink-muted">{items.length}</span>
                </h2>
                <ul className="mt-3 text-[15px]">
                  {items.map((u) => (
                    <li key={u.path}>
                      <Link
                        href={u.path}
                        className="flex min-h-10 items-center text-ink-soft underline-offset-4 transition hover:text-ink hover:underline"
                      >
                        {u.title}
                      </Link>
                    </li>
                  ))}
                </ul>
              </section>
            );
          })}
        </div>
      </section>
    </main>
  );
}
