import Link from "next/link";
import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { Car, MapPin, Plane, ShieldCheck } from "lucide-react";
import { db } from "@/lib/db";
import { KENNEL, homeBase } from "@/lib/kennel";
import { businessFacts, confirmByPhone } from "@/lib/business-facts";
import { PAYMENT_METHODS_LINE } from "@/lib/payment-safety";
import { SITE, breadcrumbJsonLd } from "@/lib/seo";
import { BREED_PROGRAMS } from "@/lib/breed-programs";
import { faqJsonLd, nearbyCity, type Faq } from "@/lib/breed-faqs";
import { getBreedStats } from "@/lib/breed-stats";
import { fromPrice, overall } from "@/lib/seo-copy";
import { listPhrase } from "@/lib/puppy-look";
import {
  CLIMATE_NOTES,
  DELIVERY_STATES,
  deliveryMethodFor,
  milesFromKennel,
  nearbyStates,
  stateBySlug,
  type DeliveryState,
} from "@/lib/locations";
import { toPetCardData } from "@/lib/pet-card-data";
import { JsonLd } from "@/components/seo/json-ld";
import { PetCard } from "@/components/marketing/pet-card";
import { VerificationBar } from "@/components/marketing/verification-bar";
import { Button } from "@/components/ui/button";

// Cached and rebuilt at most every 5 minutes; admin edits revalidate it at once.
export const revalidate = 300;
// Unknown slugs are a real 404, not a 200 "not found" page.
export const dynamicParams = false;

interface PageProps {
  params: Promise<{ state: string }>;
}

export function generateStaticParams() {
  return DELIVERY_STATES.map((s) => ({ state: s.slug }));
}


export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { state: slug } = await params;
  const state = stateBySlug(slug);
  if (!state) return {};

  const [city1, city2] = state.cities;
  /* The query is "puppies for sale in <state>" or "<breed> puppies for sale
     <state>", so the state goes first and the breeds follow; a long state
     name only truncates the last breed. The live count and starting price
     lead the description. */
  // Our own state also carries the nearby city ("puppies for sale charlotte nc").
  const near = state.abbr === KENNEL.postal.addressRegion ? nearbyCity() : null;
  // The longest wording that fits Google's ~60 characters for this state.
  const title = near
    ? `Puppies for Sale in ${state.name}, near ${near.city}`
    : [
        `Puppies for Sale in ${state.name}: French Bulldog, Cavapoo, Poodle`,
        `Puppies for Sale in ${state.name}: Frenchie, Cavapoo, Poodle`,
        `${state.name} Puppies for Sale: Frenchie, Cavapoo, Poodle`,
      ].find((t) => t.length <= 60) ?? `${state.name} Puppies for Sale: Frenchie, Cavapoo`;
  const all = overall(await getBreedStats());
  const from = fromPrice(all);
  /* Each state's own delivery facts, so no two of the 51 descriptions match:
     how far we drive and to which cities, or which airports the flight
     nanny lands at. */
  const miles = milesFromKennel(state);
  const airports = state.airports.slice(0, 2).map((a) => a.code);
  const cities = city2 ? `${city1} and ${city2}` : city1;
  // Longest first; the state's own delivery sentence must always fit.
  const metaMethod = deliveryMethodFor(state);
  const hows =
    metaMethod === null
      ? [
          `Driven to your door in ${cities} or flown in-cabin by a flight nanny, never cargo.`,
          "Driven to your door or flown in-cabin with a flight nanny, never cargo.",
        ]
      : metaMethod === "ground" && miles !== null
      ? [
          `Driven ${miles.toLocaleString("en-US")} miles to your door in ${cities} or anywhere in ${state.abbr}, never cargo.`,
          `Driven ${miles.toLocaleString("en-US")} miles to your door, never cargo.`,
        ]
      : [
          `Flown in-cabin by a flight nanny to ${listPhrase(airports)} for ${cities}, never cargo.`,
          `Flown in-cabin by a flight nanny to ${listPhrase(airports)}, never cargo.`,
          "Flown in-cabin by a flight nanny, never cargo.",
        ];
  const leads = [
    `French Bulldog, Cavapoo, Poodle & Dachshund puppies for sale in ${state.name}${from ? `, ${from}` : ""}.`,
    `Frenchie, Cavapoo, Poodle & Dachshund puppies for sale in ${state.name}.`,
  ];
  const description =
    leads.flatMap((l) => hows.map((h) => `${l} ${h}`)).find((d) => d.length <= 158) ?? `${leads[1]} ${hows.at(-1)}`;
  const url = `/puppies-for-sale/${state.slug}`;

  return {
    title: { absolute: title },
    description,
    alternates: { canonical: url },
    openGraph: { title, description, url, type: "website" },
    twitter: { title, description },
    other: {
      "geo.region": `US-${state.abbr}`,
      "geo.placename": state.name,
    },
  };
}

function stateFaqs(state: DeliveryState, method: "ground" | "flight" | null, miles: number | null): Faq[] {
  const { pickup, ground, flightNanny } = KENNEL.delivery.methods;
  const airport = state.airports[0];
  const city = state.cities[0];
  const base = homeBase();

  return [
    {
      question: `Do you sell puppies in ${state.name}?`,
      answer:
        `Yes. We deliver French Bulldog, Cavapoo, Poodle and Dachshund puppies anywhere in ${state.name}, including ` +
        `${state.cities.join(", ")}. Every puppy is raised in our home${base ? ` in ${base}` : ""}, comes from health-tested parents, ` +
        `and leaves with a full vet record and a written health guarantee.`,
    },
    {
      question: `How does a puppy get to ${city}?`,
      answer:
        method === null || miles === null
          ? `It depends on the distance, and we agree it with you before you pay anything. For shorter trips: ${ground.charAt(0).toLowerCase()}${ground.slice(1)}. ` +
            `For longer ones: ${flightNanny.charAt(0).toLowerCase()}${flightNanny.slice(1)} — for ${state.name} that is usually ${airport.name} (${airport.code}). We never ship a puppy as air cargo.`
          : method === "ground"
          ? `${city} is about ${miles} miles from us in a straight line, so we drive. ${ground}. ` +
            `If you would rather fly the last stretch or collect, either is possible.`
          : `${city} is about ${miles} miles from us in a straight line, so the puppy flies. ${flightNanny} — ` +
            `for ${state.name} that is usually ${airport.name} (${airport.code}). We never ship a puppy as air cargo.`,
    },
    {
      question: `How much is puppy delivery to ${state.name}?`,
      answer:
        `The delivery fee depends on the method and the exact address, so we quote it per puppy in the information ` +
        `pack you can request from any puppy's page — before you pay anything. ${pickup} is free.`,
    },
    ...(state.note
      ? [{ question: `Is there anything special about getting a puppy to ${state.name}?`, answer: state.note }]
      : []),
    {
      question: `Can I pick up my puppy instead of having it delivered to ${state.name}?`,
      answer:
        `Yes. ${pickup}${base ? `, at our home in ${base}` : ""}. Many buyers combine collection with meeting the parents; ` +
        `we would rather you came if you can.`,
    },
    {
      question: `Is it safe to buy a puppy online in ${state.name}?`,
      answer:
        `Only from a breeder you can verify. Ask for a live video call with the puppy and its mother, a licence number ` +
        `you can look up, and payment details that come from the breeder's own domain and are confirmed by phone before ` +
        `you send anything. ${businessFacts().usdaLicence ? `We hold USDA licence #${businessFacts().usdaLicence}; o` : "O"}ur payment details only ever come from an ` +
        `@${KENNEL.domain} address, and we confirm them ${confirmByPhone()}. ${PAYMENT_METHODS_LINE}`,
    },
  ];
}

export default async function StatePage({ params }: PageProps) {
  const { state: slug } = await params;
  const state = stateBySlug(slug);
  if (!state) notFound();

  const [pets, stats] = await Promise.all([
    db.pet.findMany({
      where: { status: "AVAILABLE" },
      include: { media: { orderBy: { sortOrder: "asc" } } },
      orderBy: { createdAt: "desc" },
      take: 8,
    }),
    getBreedStats(),
  ]);

  const miles = milesFromKennel(state);
  const homeNear = state.abbr === KENNEL.postal.addressRegion ? nearbyCity() : null;
  const method = deliveryMethodFor(state);
  const climate = CLIMATE_NOTES[state.climate];
  const faqs = stateFaqs(state, method, miles);
  const nearby = nearbyStates(state);
  const totalAvailable = [...stats.values()].reduce((n, s) => n + s.count, 0);
  const url = `${SITE.url}/puppies-for-sale/${state.slug}`;
  const base = homeBase();
  const [city1, ...otherCities] = state.cities;

  const serviceLd = {
    "@context": "https://schema.org",
    "@type": "Service",
    "@id": `${url}#service`,
    name: `Puppy delivery to ${state.name}`,
    serviceType: "Puppy sales and delivery",
    description: `Health-tested French Bulldog, Cavapoo, Poodle and Dachshund puppies delivered to ${state.name}.`,
    provider: { "@id": `${SITE.url}/#organization` },
    areaServed: {
      "@type": "State",
      name: state.name,
      containedInPlace: { "@type": "Country", name: "United States" },
    },
    hasOfferCatalog: {
      "@type": "OfferCatalog",
      name: `Puppies for sale in ${state.name}`,
      // Catalogues, not Products: an unpriced Product is an invalid product
      // snippet in Search Console (see the organization block in lib/seo.ts).
      itemListElement: BREED_PROGRAMS.map((b) => ({
        "@type": "OfferCatalog",
        name: `${b.breed} puppies for sale`,
        url: `${SITE.url}/breeds/${b.slug}`,
      })),
    },
  };

  return (
    <main className="grain flex-1">
      <JsonLd
        id="state"
        data={[
          serviceLd,
          faqJsonLd(faqs),
          breadcrumbJsonLd([
            { name: "Home", url: SITE.url },
            { name: "Puppies for sale by state", url: `${SITE.url}/puppies-for-sale` },
            { name: state.name, url },
          ]),
        ]}
      />

      <VerificationBar />

      {/* The answer to "can I get one of these puppies in <state>" sits in the
          first paragraph: answer engines weight a page's opening heavily. */}
      <header className="border-b border-ink/10">
        <div className="container py-10 md:py-16">
          <nav aria-label="Breadcrumb" className="text-sm text-ink-muted">
            <Link href="/" className="hover:text-ink">Home</Link>
            <span className="mx-2" aria-hidden>/</span>
            <Link href="/puppies-for-sale" className="hover:text-ink">By state</Link>
            <span className="mx-2" aria-hidden>/</span>
            <span>{state.name}</span>
          </nav>

          <h1 className="mt-5 max-w-4xl font-display text-[clamp(2rem,6vw,4.5rem)] leading-[0.98] tracking-tight">
            Puppies for sale in {state.name}
          </h1>
          <p className="mt-3 font-display text-xl tracking-tight text-terracotta-dark md:text-2xl">
            French Bulldogs, Cavapoos, Poodles &amp; Dachshunds, delivered to {city1}
            {otherCities.length ? ` and across ${state.name}` : ""}
          </p>

          <p className="mt-6 max-w-3xl text-lg leading-relaxed text-ink-soft">
            Yes — we deliver health-tested French Bulldog, Cavapoo, Poodle and Dachshund
            puppies to {state.name}
            {otherCities.length ? `, including ${state.cities.join(", ")}` : ""}.{" "}
            {method === null || miles === null || !base
              ? `Your puppy is either driven to your door by a member of our team or flown in the cabin with a flight nanny and handed to you at ${state.airports[0].name} (${state.airports[0].code}) — whichever suits the distance.`
              : method === "ground"
              ? `${city1} is about ${miles} miles from our home in ${base}, close enough that we drive your puppy to your door ourselves.`
              : `${city1} is about ${miles} miles from our home in ${base}, so your puppy flies in the cabin with a flight nanny and is handed to you at ${state.airports[0].name} (${state.airports[0].code}).`}{" "}
            Every puppy comes from OFA- and DNA-tested parents, with a full vet
            record and a written health guarantee.
          </p>

          {homeNear ? (
            <div className="mt-6 max-w-3xl rounded-2xl border border-teal/25 bg-teal-soft/50 px-5 py-4">
              <h2 className="font-display text-lg tracking-tight text-ink">
                Puppies near {homeNear.city}, {state.abbr}
              </h2>
              <p className="mt-2 text-sm leading-relaxed text-ink-soft">
                We raise our puppies {homeNear.drive} from {homeNear.city}. Meet your
                French Bulldog, Cavapoo, Toy Poodle or Dachshund puppy in person and collect by appointment, or have a member of our
                team drive the puppy to your door anywhere in {state.name}.
              </p>
              <ul className="mt-3 flex flex-wrap gap-2">
                {BREED_PROGRAMS.map((b) => (
                  <li key={b.slug}>
                    <Link
                      href={`/breeds/${b.slug}`}
                      className="inline-flex rounded-full border border-ink/15 bg-cream-50 px-3.5 py-1.5 text-xs font-medium transition hover:border-ink"
                    >
                      {b.breed} puppies, {state.abbr}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          ) : null}

          {state.note ? (
            <p className="mt-5 max-w-3xl rounded-2xl border border-terracotta/30 bg-terracotta/[0.06] px-5 py-4 text-sm leading-relaxed text-ink-soft">
              <strong className="font-semibold text-ink">Before you buy for {state.name}: </strong>
              {state.note}
            </p>
          ) : null}

          <div className="mt-8 flex flex-wrap gap-3">
            <Link href="/adopt">
              <Button size="lg">See all {totalAvailable} available puppies</Button>
            </Link>
            <a href="#delivery">
              <Button variant="outline" size="lg">How delivery works</Button>
            </a>
          </div>
        </div>
      </header>

      {/* Facts as a table — extractable by crawlers and scannable by people. */}
      <section className="border-b border-ink/10 bg-cream-50">
        <div className="container py-12 md:py-16">
          <h2 className="font-display text-3xl tracking-tight md:text-4xl">
            Delivery to {state.name} at a glance
          </h2>
          {/* Stacks label over value on phones (a forced min-width used to
              cut the values off mid-word); a real table from sm up. */}
          <div className="mt-8">
            <table className="w-full border-collapse text-left">
              <tbody className="text-sm md:text-base">
                {([
                  miles !== null && base ? ["Distance", `About ${miles} miles from ${base} to ${city1} (straight line)`] : null,
                  ["How your puppy travels", method === null ? "Driven by our team, or in the cabin with a flight nanny — never cargo" : method === "ground" ? "Driven by our staff, door to door" : "In the cabin with a flight nanny — never cargo"],
                  ["Handover", method === null ? `Your door, or ${state.airports.map((a) => `${a.name} (${a.code})`).join(" · ")}` : method === "ground" ? `Your home, anywhere in ${state.name}` : state.airports.map((a) => `${a.name} (${a.code})`).join(" · ")],
                  ["Cities we deliver to", `${state.cities.join(", ")} and everywhere else in ${state.name}`],
                  ["Breeds available", BREED_PROGRAMS.map((b) => `${b.breed} (${stats.get(b.breed)?.count ?? 0})`).join(", ")],
                  ["Climate to plan for", climate.label],
                  ["Collect in person instead", base ? `Yes, at our home in ${base}, by appointment` : "Yes, by appointment"],
                ] as ([string, string] | null)[]).filter((r): r is [string, string] => r !== null).map(([label, value]) => (
                  <tr key={label} className="block border-b border-cream-300 py-3 sm:table-row sm:py-0">
                    <th scope="row" className="block text-xs font-medium uppercase tracking-wide text-ink-muted sm:table-cell sm:w-56 sm:py-3.5 sm:pr-6 sm:align-top sm:text-sm sm:normal-case sm:tracking-normal md:text-base">
                      {label}
                    </th>
                    <td className="mt-1 block sm:mt-0 sm:table-cell sm:py-3.5 sm:align-top">{value}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </section>

      {pets.length > 0 ? (
        <section className="border-b border-ink/10">
          <div className="container py-12 md:py-16">
            <div className="flex flex-wrap items-end justify-between gap-4">
              <h2 className="font-display text-3xl tracking-tight md:text-4xl">
                Puppies available for {state.name} now
              </h2>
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

      {/* Breed-by-breed, with care notes for this state's climate — the
          part of the page that is genuinely different in every state. */}
      <section className="border-b border-ink/10 bg-cream-50">
        <div className="container py-12 md:py-16">
          <h2 className="font-display text-3xl tracking-tight md:text-4xl">
            Which breed suits {state.name}?
          </h2>
          <p className="mt-3 max-w-2xl text-ink-soft">
            {climate.label} shape what each breed needs from you. What owners
            in {state.name} should plan for:
          </p>
          <ul className="mt-8 grid gap-4 md:grid-cols-3">
            {BREED_PROGRAMS.map((b) => (
              <li key={b.slug} className="flex flex-col rounded-3xl border border-ink/10 bg-cream-100 p-6 md:p-7">
                <h3 className="font-display text-2xl tracking-tight">
                  {b.breed} puppies in {state.name}
                </h3>
                <p className="mt-1 text-sm text-ink-muted">
                  {stats.get(b.breed)?.count ?? 0} available now
                </p>
                <p className="mt-4 text-sm leading-relaxed text-ink-soft">
                  {climate.byBreed[b.slug]}
                </p>
                <Link
                  href={`/breeds/${b.slug}`}
                  className="mt-auto pt-5 text-sm font-medium text-terracotta-dark underline-offset-4 hover:underline"
                >
                  {b.breed} health testing, size &amp; costs →
                </Link>
              </li>
            ))}
          </ul>
        </div>
      </section>

      <section id="delivery" className="scroll-mt-24 border-b border-ink/10">
        <div className="container py-12 md:py-16">
          <h2 className="font-display text-3xl tracking-tight md:text-4xl">
            How we get your puppy to {state.name}
          </h2>
          <ul className="mt-8 grid gap-4 md:grid-cols-3">
            {[
              { icon: Car, title: "Ground delivery", body: KENNEL.delivery.methods.ground, on: method === "ground" },
              { icon: Plane, title: "Flight nanny", body: KENNEL.delivery.methods.flightNanny, on: method === "flight" },
              { icon: MapPin, title: "Collect in person", body: KENNEL.delivery.methods.pickup, on: false },
            ].map(({ icon: Icon, title, body, on }) => (
              <li
                key={title}
                className={
                  "rounded-3xl border p-6 md:p-7 " +
                  (on ? "border-ink bg-cream-50" : "border-ink/10")
                }
              >
                <Icon className="h-5 w-5 text-teal-dark" aria-hidden />
                <h3 className="mt-3 font-display text-xl tracking-tight">
                  {title}
                  {on ? (
                    <span className="ml-2 align-middle font-mono text-[10px] uppercase tracking-[0.18em] text-teal-dark">
                      Usual for {state.abbr}
                    </span>
                  ) : null}
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-ink-soft">{body}.</p>
              </li>
            ))}
          </ul>
          <p className="mt-6 flex items-start gap-2 text-sm text-ink-muted">
            <ShieldCheck className="mt-0.5 h-4 w-4 flex-shrink-0 text-sage-dark" aria-hidden />
            We never ship puppies as air cargo. Delivery fees are quoted per
            puppy in the information pack, before you pay anything.
          </p>
          <p className="mt-3 text-sm">
            <Link href="/guides/how-flight-nanny-puppy-delivery-works" className="font-medium text-terracotta-dark underline-offset-4 hover:underline">
              How flight nanny delivery works
            </Link>
            <span className="mx-2 text-ink-muted" aria-hidden>·</span>
            <Link href="/guides/how-to-avoid-puppy-scams" className="font-medium text-terracotta-dark underline-offset-4 hover:underline">
              How to avoid puppy scams
            </Link>
            <span className="mx-2 text-ink-muted" aria-hidden>·</span>
            <Link href="/faq" className="font-medium text-terracotta-dark underline-offset-4 hover:underline">
              Every buyer question, answered
            </Link>
          </p>
        </div>
      </section>

      <section id="faq" className="scroll-mt-24 border-b border-ink/10">
        <div className="container py-12 md:py-16">
          <h2 className="font-display text-3xl tracking-tight md:text-4xl">
            Buying a puppy in {state.name}: questions, answered
          </h2>
          <dl className="mt-8 max-w-4xl divide-y divide-cream-300 border-y border-cream-300">
            {faqs.map((faq) => (
              <div key={faq.question} className="py-6">
                <dt className="font-display text-xl tracking-tight md:text-2xl">{faq.question}</dt>
                <dd className="mt-3 leading-relaxed text-ink-soft">{faq.answer}</dd>
              </div>
            ))}
          </dl>
        </div>
      </section>

      <section className="bg-cream-50">
        <div className="container py-12 md:py-16">
          <h2 className="font-display text-2xl tracking-tight md:text-3xl">
            Nearby states we deliver to
          </h2>
          <ul className="mt-6 flex flex-wrap gap-3">
            {nearby.map((s) => (
              <li key={s.slug}>
                <Link
                  href={`/puppies-for-sale/${s.slug}`}
                  className="inline-flex rounded-full border border-ink/15 px-5 py-2.5 text-sm font-medium transition hover:border-ink"
                >
                  Puppies for sale in {s.name}
                </Link>
              </li>
            ))}
            <li>
              <Link
                href="/puppies-for-sale"
                className="inline-flex rounded-full px-5 py-2.5 text-sm font-medium text-terracotta-dark underline-offset-4 hover:underline"
              >
                All 50 states →
              </Link>
            </li>
          </ul>
        </div>
      </section>
    </main>
  );
}
