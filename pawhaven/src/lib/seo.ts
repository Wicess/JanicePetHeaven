import type { Metadata } from "next";
import { KENNEL } from "@/lib/kennel";
import { BREED_PROGRAMS } from "@/lib/breed-programs";

/**
 * Site identity, derived from KENNEL.
 *
 * This used to be a second, contradictory business: "AdoptSphere, Inc." of
 * Austin, TX, described as a rescue network. It fed every <title>, Open Graph
 * tag and Organization JSON-LD on the site, while every page a human read said
 * PetBuddyHub of Waxhaw, NC — a breeder. Search engines and LLMs resolve an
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
  shortName: KENNEL.name,
  tagline: "French Bulldog, Cavapoo & Poodle puppies for sale",
  // Getters below: location, phone and legal name are admin-editable.
  get description() {
    return (
      `Licensed breeder of French Bulldog, Cavapoo and Poodle puppies, raised at home in ` +
      `${KENNEL.postal.addressLocality}, ${KENNEL.postal.addressRegion} and delivered to all 50 states by ground ` +
      "or in-cabin flight nanny. Every parent is OFA- and DNA-tested, and every puppy comes with " +
      "full vet records and a written health guarantee."
    );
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
    geoLat: KENNEL.geo.latitude,
    geoLng: KENNEL.geo.longitude,
    foundingYear: "2021",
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
    "USDA licensed breeder",
    `puppies for sale ${KENNEL.postal.addressRegion}`,
  ] as string[],
} as const;

/** Common metadata applied to every public page. */
export const baseMetadata: Metadata = {
  metadataBase: new URL(SITE.url),
  // Ownership proof for Google Search Console and Bing Webmaster Tools.
  verification: {
    google: "05rJ-9BJFI0bnMchyOdxBZW3_1BwKaZOd9weDS8_cDU",
    other: { "msvalidate.01": "A8C9495020F192A25CD68B7F02D73D38" },
  },
  title: {
    default: `${SITE.name} · ${SITE.tagline}`,
    template: `%s · ${SITE.name}`,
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
    title: `${SITE.name} · ${SITE.tagline}`,
    description: SITE.description,
    url: SITE.url,
    countryName: SITE.organization.countryName,
  },

  twitter: {
    card: "summary_large_image",
    site: SITE.twitter.handle,
    creator: SITE.twitter.creator,
    title: `${SITE.name} · ${SITE.tagline}`,
    description: SITE.description,
  },

  formatDetection: {
    email: true,
    telephone: true,
    address: true,
  },

  // Geo + region tags help Bing, DuckDuckGo, and some crawlers target US users.
  other: {
    "geo.region": `US-${SITE.organization.state}`,
    "geo.placename": `${SITE.organization.city}, ${SITE.organization.state}`,
    "geo.position": `${SITE.organization.geoLat};${SITE.organization.geoLng}`,
    ICBM: `${SITE.organization.geoLat}, ${SITE.organization.geoLng}`,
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
  const fullAddress = {
    "@type": "PostalAddress",
    streetAddress: SITE.organization.addressLine1,
    addressLocality: SITE.organization.city,
    addressRegion: SITE.organization.state,
    postalCode: SITE.organization.postalCode,
    addressCountry: SITE.organization.country,
  };

  /**
   * LocalBusiness, not NGO/AnimalShelter.
   *
   * The previous typing described a nonprofit animal shelter, which is a
   * different legal entity and a different search intent from a licensed
   * breeder. schema.org has no "dog breeder" type, so LocalBusiness carries
   * the address and geo that local ranking depends on, and additionalType
   * points at the Wikidata concept so an engine resolving the entity has
   * something unambiguous to attach to.
   */
  const organization = {
    "@context": "https://schema.org",
    "@type": ["LocalBusiness", "Organization"],
    "@id": `${SITE.url}/#organization`,
    additionalType: "https://www.wikidata.org/wiki/Q1195942",
    name: SITE.name,
    legalName: SITE.organization.legalName,
    url: SITE.url,
    logo: `${SITE.url}/icon`,
    image: `${SITE.url}/opengraph-image`,
    description: SITE.description,
    foundingDate: SITE.organization.foundingYear,
    address: fullAddress,
    geo: {
      "@type": "GeoCoordinates",
      latitude: SITE.organization.geoLat,
      longitude: SITE.organization.geoLng,
    },
    telephone: SITE.organization.phone,
    email: SITE.organization.email,
    // Visits are by appointment, so no openingHoursSpecification is published
    // rather than publishing hours we do not actually keep.
    // Delivered nationwide; the state pages each declare their own State.
    areaServed: { "@type": "Country", name: "United States" },
    slogan: "Health-tested puppies, delivered to all 50 states",
    // Puppies sell for several thousand dollars; "$$$" is schema.org's
    // conventional shorthand and avoids publishing exact prices.
    priceRange: "$$$",
    currenciesAccepted: "USD",
    makesOffer: BREED_PROGRAMS.map((b) => ({
      "@type": "Offer",
      itemOffered: {
        "@type": "Product",
        name: `${b.breed} puppies`,
        url: `${SITE.url}/breeds/${b.slug}`,
      },
    })),
    knowsAbout: [
      ...BREED_PROGRAMS.map((b) => b.breed),
      "Toy Poodle",
      "Miniature Poodle",
      "Canine health testing",
      "OFA screening",
      "Embark DNA panels",
      "Puppy socialisation",
      "Flight nanny puppy delivery",
    ],
    hasCredential: [
      {
        "@type": "EducationalOccupationalCredential",
        credentialCategory: "USDA Class A licence",
        identifier: KENNEL.usdaLicence,
      },
      {
        "@type": "EducationalOccupationalCredential",
        credentialCategory: "State kennel permit",
        identifier: KENNEL.statePermit,
      },
    ],
    // Only profiles we actually own. sameAs is how search and AI engines join
    // an entity across the web; a guessed handle that belongs to someone else
    // merges us with a stranger.
    ...(KENNEL.sameAs.length ? { sameAs: [...KENNEL.sameAs] } : {}),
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
