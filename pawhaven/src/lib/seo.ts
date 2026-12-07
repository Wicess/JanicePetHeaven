import type { Metadata } from "next";
import { KENNEL } from "@/lib/kennel";
import { BREED_PROGRAMS } from "@/lib/breed-programs";
import { businessFacts, siteDescription } from "@/lib/business-facts";

/**
 * Site identity, derived from KENNEL.
 *
 * This used to be a second, contradictory business: "AdoptSphere, Inc." of
 * Austin, TX, described as a rescue network. It fed every <title>, Open Graph
 * tag and Organization JSON-LD on the site, while every page a human read said
 * the breeder actually trading here. Search engines and LLMs resolve an
 * entity from exactly those signals, so we were telling them the wrong name,
 * the wrong business model and the wrong state. With proximity worth roughly
 * 55% of local ranking weight, being geo-located 1,100 miles from the premises
 * is not a cosmetic bug.
 *
 * There is now one source of truth: edit KENNEL, and titles, OG tags, schema
 * and the PDF pack all move together.
 */
export const SITE = {
  name: KENNEL.name,
  // Home-screen label: the full name is cut off under an app icon.
  shortName: "Janice Pets",
  tagline: "French Bulldog, Cavapoo, Poodle & Dachshund puppies for sale",
  // Getters below: location, phone and legal name are admin-editable.
  // From lib/business-facts: says "licensed" only once a real licence is
  // entered, and makes no health or guarantee promise a crawler would lift
  // out of context as a verified fact.
  get description() {
    return siteDescription();
  },
  url:
    process.env.NEXT_PUBLIC_SITE_URL?.replace(/\/$/, "") ??
    KENNEL.siteUrl.replace(/\/$/, ""),
  locale: "en_US",
  language: "en-US",
  themeColor: "#FAF7F2",

  // No handle until the account exists: a guessed one could belong to
  // someone else and would be attributed to every shared link.
  twitter: {
    handle: undefined as string | undefined,
    creator: undefined as string | undefined,
  },

  organization: {
    get legalName() {
      return KENNEL.legalName;
    },
    get addressLine1() {
      return KENNEL.postal.streetAddress;
    },
    get city() {
      return KENNEL.postal.addressLocality;
    },
    get state() {
      return KENNEL.postal.addressRegion;
    },
    get postalCode() {
      return KENNEL.postal.postalCode;
    },
    country: "US",
    countryName: "United States",
    get phone() {
      return KENNEL.phone;
    },
    email: KENNEL.inboxEmail,
    geoLat: KENNEL.geo?.latitude ?? null,
    geoLng: KENNEL.geo?.longitude ?? null,
  },

  // Meta keywords do not rank, but they document intent for the team and are
  // the shortlist the breed hubs and page titles are actually written against.
  keywords: [
    "french bulldog puppies for sale",
    "cavapoo puppies for sale",
    "poodle puppies for sale",
    "toy poodle puppies for sale",
    "mini cavapoo puppies",
    "fluffy french bulldog puppies",
    "puppies for sale near me",
    "health tested puppies",
    "puppy delivery flight nanny",
    ...(KENNEL.postal.addressRegion ? [`puppies for sale ${KENNEL.postal.addressRegion}`] : []),
  ] as string[],
} as const;

/** Common metadata applied to every public page. */
export const baseMetadata: Metadata = {
  metadataBase: new URL(SITE.url),
  // Ownership proof for Google Search Console and Bing Webmaster Tools.
  /* Ownership tokens for janicepetheaven.com in Google Search Console and
     Bing Webmaster Tools. Public by nature (they are in every page's head)
     and useless on any other domain, so the defaults live here; the env vars
     override them if a console ever reissues one. */
  /* Every code ever issued stays: removing one un-verifies the property it
     belongs to. Newest first (2026-12-07: apex-domain properties). */
  verification: {
    google: [
      ...new Set([
        "ZSV0EJKONvAXT6RkIRy8YyrMSBvufeW1iiojZS3KR_0",
        "awmT_TsccTlLEbsf1eB5cUTKjwImASmvOsj4uOHWmlg",
        ...(process.env.NEXT_PUBLIC_GOOGLE_SITE_VERIFICATION ? [process.env.NEXT_PUBLIC_GOOGLE_SITE_VERIFICATION] : []),
      ]),
    ],
    other: {
      "msvalidate.01": [
        ...new Set([
          "549DCDA9986CF130260F85FD9EECFB34",
          "A8C9495020F192A25CD68B7F02D73D38",
          ...(process.env.NEXT_PUBLIC_BING_SITE_VERIFICATION ? [process.env.NEXT_PUBLIC_BING_SITE_VERIFICATION] : []),
        ]),
      ],
    },
  },
  /* No brand in titles: nobody searches the name yet, so every character goes
     to what buyers type. Each page writes its own full title. */
  title: {
    default: "French Bulldog, Cavapoo, Poodle & Dachshund Puppies for Sale",
    template: "%s",
  },
  description: SITE.description,
  applicationName: SITE.name,
  generator: "Next.js",
  keywords: SITE.keywords,
  category: "Puppies for sale",
  authors: [{ name: SITE.organization.legalName, url: SITE.url }],
  publisher: SITE.organization.legalName,
  creator: SITE.organization.legalName,

  /* No default canonical. One here is inherited by every page that does not
     set its own, which told Google that /faq, /about and the rest were
     duplicates of the homepage and should be dropped from the index. Each
     page declares its own canonical instead. */
  alternates: {
    types: {
      "application/rss+xml": [
        {
          url: "/feed.xml",
          title: `${SITE.name} Journal`,
        },
      ],
    },
  },

  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      "max-image-preview": "large",
      "max-snippet": -1,
      "max-video-preview": -1,
    },
  },

  openGraph: {
    type: "website",
    locale: SITE.locale,
    siteName: SITE.name,
    title: "French Bulldog, Cavapoo, Poodle & Dachshund Puppies for Sale",
    description: SITE.description,
    url: SITE.url,
    countryName: SITE.organization.countryName,
  },

  twitter: {
    card: "summary_large_image",
    site: SITE.twitter.handle,
    creator: SITE.twitter.creator,
    title: "French Bulldog, Cavapoo, Poodle & Dachshund Puppies for Sale",
    description: SITE.description,
  },

  formatDetection: {
    email: true,
    telephone: true,
    address: true,
  },

  // Geo + region tags help Bing, DuckDuckGo, and some crawlers target US users.
  // Only once the real location is saved; until then no place is claimed.
  other: {
    ...(SITE.organization.state
      ? { "geo.region": `US-${SITE.organization.state}` }
      : {}),
    ...(SITE.organization.city && SITE.organization.state
      ? { "geo.placename": `${SITE.organization.city}, ${SITE.organization.state}` }
      : {}),
    ...(SITE.organization.geoLat !== null && SITE.organization.geoLng !== null
      ? {
          "geo.position": `${SITE.organization.geoLat};${SITE.organization.geoLng}`,
          ICBM: `${SITE.organization.geoLat}, ${SITE.organization.geoLng}`,
        }
      : {}),
    "DC.language": SITE.language,
    "DC.coverage": "United States",
    "audience": "United States",
    "rating": "general",
  },

  appleWebApp: {
    capable: true,
    statusBarStyle: "default",
    title: SITE.name,
  },
};

/** JSON-LD: Organization + WebSite + (NGO) LocalBusiness for the homepage. */
export function siteJsonLd() {
  // Placeholder licence, phone and street address come back null from
  // businessFacts() and are left out: structured data must not present a
  // scaffolded value as a fact a buyer (or an AI answer) can rely on.
  const f = businessFacts();
  const fullAddress = {
    "@type": "PostalAddress",
    ...(f.streetAddress ? { streetAddress: f.streetAddress } : {}),
    ...(f.locality ? { addressLocality: f.locality } : {}),
    ...(f.region ? { addressRegion: f.region } : {}),
    ...(f.postalCode ? { postalCode: f.postalCode } : {}),
    addressCountry: SITE.organization.country,
  };
  const credentials = [
    f.usdaLicence && {
      "@type": "EducationalOccupationalCredential",
      credentialCategory: "USDA Class A licence",
      identifier: f.usdaLicence,
    },
    f.statePermit && {
      "@type": "EducationalOccupationalCredential",
      credentialCategory: "State kennel permit",
      identifier: f.statePermit,
    },
  ].filter(Boolean);

  /**
   * LocalBusiness, not NGO/AnimalShelter (a nonprofit shelter is a different
   * entity and intent) and not PetStore (a retail shop). schema.org has no
   * "dog breeder" type, so additionalType points at the Wikidata concept.
   *
   * No foundingDate, rating, review count or slogan: none is backed by data
   * the site holds.
   */
  /* LocalBusiness requires a real address (Google drops the entity without
     one), so until the town and state are saved in Admin → Settings this is
     a plain Organization that serves the whole country. */
  const located = Boolean(f.locality && f.region);
  const organization = {
    "@context": "https://schema.org",
    "@type": located ? ["LocalBusiness", "Organization"] : "Organization",
    "@id": `${SITE.url}/#organization`,
    additionalType: "https://www.wikidata.org/wiki/Q1195942",
    name: f.name,
    legalName: f.legalName,
    url: SITE.url,
    logo: `${SITE.url}/brand/janicepetheaven-logo.png`,
    image: `${SITE.url}/opengraph-image`,
    description: SITE.description,
    ...(located ? { address: fullAddress } : {}),
    // Coordinates only for real premises; the default is a town centre.
    ...(f.streetAddress && SITE.organization.geoLat !== null
      ? {
          geo: {
            "@type": "GeoCoordinates",
            latitude: SITE.organization.geoLat,
            longitude: SITE.organization.geoLng,
          },
        }
      : {}),
    ...(f.phone ? { telephone: f.phone } : {}),
    email: f.email,
    // Visits are by appointment, so no openingHoursSpecification is published
    // rather than publishing hours we do not actually keep.
    areaServed: { "@type": "Country", name: "United States" },
    // LocalBusiness-only properties; invalid on a plain Organization.
    ...(located
      ? { priceRange: "$$$", currenciesAccepted: "USD", paymentAccepted: "Bank transfer, Zelle, cheque" }
      : {}),
    /* Each breed as a catalogue, not a Product. Google reads every Product
       on a page as a product snippet and demands a price, review or rating
       for it; this block is on every page, so breed "Product"s with no price
       made every page on the site report 3 invalid items (Search Console,
       2026-11-04). The priced Products live where the prices do: one per
       puppy on /adopt/<puppy>, and the breed AggregateOffer on /breeds/<breed>. */
    hasOfferCatalog: {
      "@type": "OfferCatalog",
      name: "Puppies for sale",
      url: `${SITE.url}/adopt`,
      itemListElement: BREED_PROGRAMS.map((b) => ({
        "@type": "OfferCatalog",
        name: `${b.breed} puppies for sale`,
        url: `${SITE.url}/breeds/${b.slug}`,
      })),
    },
    knowsAbout: [
      ...BREED_PROGRAMS.map((b) => b.breed),
      "Toy Poodle",
      "Miniature Poodle",
      "Canine health testing",
      "OFA screening",
      "Embark DNA panels",
      "Puppy socialisation",
      "Flight nanny puppy delivery",
      "Puppy scam prevention",
    ],
    ...(credentials.length ? { hasCredential: credentials } : {}),
    // Only profiles we actually own. sameAs is how search and AI engines join
    // an entity across the web; a guessed handle that belongs to someone else
    // merges us with a stranger.
    ...(f.sameAs.length ? { sameAs: f.sameAs } : {}),
  };

  const website = {
    "@context": "https://schema.org",
    "@type": "WebSite",
    "@id": `${SITE.url}/#website`,
    name: SITE.name,
    url: SITE.url,
    inLanguage: SITE.language,
    publisher: { "@id": `${SITE.url}/#organization` },
    potentialAction: {
      "@type": "SearchAction",
      target: {
        "@type": "EntryPoint",
        urlTemplate: `${SITE.url}/adopt?q={search_term_string}`,
      },
      "query-input": "required name=search_term_string",
    },
  };

  return [organization, website];
}

/** JSON-LD breadcrumbs builder used by /adopt/[slug], /shop/[slug], etc. */
export function breadcrumbJsonLd(
  items: { name: string; url: string }[],
) {
  return {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: items.map((it, i) => ({
      "@type": "ListItem",
      position: i + 1,
      name: it.name,
      item: it.url,
    })),
  };
}
