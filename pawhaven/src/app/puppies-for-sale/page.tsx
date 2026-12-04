import Link from "next/link";
import type { Metadata } from "next";
import { KENNEL, homeBase } from "@/lib/kennel";
import { SITE, breadcrumbJsonLd } from "@/lib/seo";
import { BREED_PROGRAMS } from "@/lib/breed-programs";
import {
  DELIVERY_STATES,
  deliveryMethodFor,
  milesFromKennel,
} from "@/lib/locations";
import { JsonLd } from "@/components/seo/json-ld";
import { VerificationBar } from "@/components/marketing/verification-bar";

const TITLE = "Puppies for Sale by State, Delivered to Your Door";
const DESCRIPTION =
  "Find French Bulldog, Cavapoo, Poodle and Dachshund puppies for sale in your state. Driven to your door or flown in-cabin with a flight nanny, never shipped as cargo.";

export const metadata: Metadata = {
  title: { absolute: TITLE },
  description: DESCRIPTION,
  alternates: { canonical: "/puppies-for-sale" },
  openGraph: { title: TITLE, description: DESCRIPTION, url: "/puppies-for-sale", type: "website", images: ["/opengraph-image"] },
};

/** Census regions — a familiar way to scan 51 links. */
const REGIONS: { name: string; abbrs: string[] }[] = [
  { name: "South", abbrs: ["AL", "AR", "DE", "DC", "FL", "GA", "KY", "LA", "MD", "MS", "NC", "OK", "SC", "TN", "TX", "VA", "WV"] },
  { name: "Northeast", abbrs: ["CT", "ME", "MA", "NH", "NJ", "NY", "PA", "RI", "VT"] },
  { name: "Midwest", abbrs: ["IL", "IN", "IA", "KS", "MI", "MN", "MO", "NE", "ND", "OH", "SD", "WI"] },
  { name: "West", abbrs: ["AK", "AZ", "CA", "CO", "HI", "ID", "MT", "NV", "NM", "OR", "UT", "WA", "WY"] },
];

export default function PuppiesByStatePage() {
  const base = homeBase();
  const byAbbr = new Map(DELIVERY_STATES.map((s) => [s.abbr, s]));

  const itemList = {
    "@context": "https://schema.org",
    "@type": "ItemList",
    name: "Puppies for sale by state",
    itemListElement: DELIVERY_STATES.map((s, i) => ({
      "@type": "ListItem",
      position: i + 1,
      name: `Puppies for sale in ${s.name}`,
      url: `${SITE.url}/puppies-for-sale/${s.slug}`,
    })),
  };

  return (
    <main className="grain flex-1">
      <JsonLd
        id="states"
        data={[
          itemList,
          breadcrumbJsonLd([
            { name: "Home", url: SITE.url },
            { name: "Puppies for sale by state", url: `${SITE.url}/puppies-for-sale` },
          ]),
        ]}
      />
      <VerificationBar />

      <header className="border-b border-ink/10">
        <div className="container py-10 md:py-16">
          <h1 className="max-w-4xl font-display text-[clamp(2rem,6vw,4.5rem)] leading-[0.98] tracking-tight">
            Puppies for sale near you, delivered to all 50 states
          </h1>
          <p className="mt-6 max-w-3xl text-lg leading-relaxed text-ink-soft">
            We raise French Bulldog, Cavapoo, Poodle and Dachshund puppies at our home
            {base ? ` in ${base}` : ""} and deliver them anywhere in the United States. Within about{" "}
            {KENNEL.delivery.groundMaxMiles} miles we drive your puppy to your
            door; further away, a flight nanny flies with the puppy in the cabin
            and hands over at your nearest major airport. No puppy of ours ever
            travels as cargo. Pick your state for delivery details, local care
            advice and the puppies available now.
          </p>
          <ul className="mt-8 flex flex-wrap gap-3">
            {BREED_PROGRAMS.map((b) => (
              <li key={b.slug}>
                <Link
                  href={`/breeds/${b.slug}`}
                  className="inline-flex rounded-full border border-ink/15 px-5 py-2.5 text-sm font-medium transition hover:border-ink"
                >
                  {b.breed} puppies for sale
                </Link>
              </li>
            ))}
          </ul>
        </div>
      </header>

      <section>
        <div className="container grid gap-12 py-12 md:grid-cols-2 md:py-16 xl:grid-cols-4">
          {REGIONS.map((region) => (
            <div key={region.name}>
              <h2 className="font-display text-2xl tracking-tight">{region.name}</h2>
              <ul className="mt-4 divide-y divide-cream-300 border-y border-cream-300">
                {region.abbrs
                  .map((a) => byAbbr.get(a))
                  .filter((s) => s !== undefined)
                  .sort((a, b) => a.name.localeCompare(b.name))
                  .map((s) => (
                    <li key={s.slug}>
                      <Link
                        href={`/puppies-for-sale/${s.slug}`}
                        className="flex items-baseline justify-between gap-3 py-2.5 text-sm transition hover:text-terracotta-dark"
                      >
                        <span className="font-medium">Puppies for sale in {s.name}</span>
                        {deliveryMethodFor(s) !== null ? (
                          <span className="shrink-0 font-mono text-[11px] text-ink-muted">
                            {deliveryMethodFor(s) === "ground" ? "Driven" : "Flown"}
                            {milesFromKennel(s) !== null ? ` · ${milesFromKennel(s)!.toLocaleString("en-US")} mi` : ""}
                          </span>
                        ) : null}
                      </Link>
                    </li>
                  ))}
              </ul>
            </div>
          ))}
        </div>
      </section>
    </main>
  );
}
