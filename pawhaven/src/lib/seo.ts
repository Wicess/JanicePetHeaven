import type { Metadata } from "next";
import { KENNEL } from "@/lib/kennel";
import { BREED_PROGRAMS } from "@/lib/breed-programs";

/**
 * Site identity, derived from KENNEL.
 *
 * This used to be a second, contradictory business: "AdoptSphere, Inc." of
 * Austin, TX, described as a rescue network. It fed every <title>, Open Graph
 * tag and Organization JSON-LD on the site, while every page a human read said
 * PawHaven of Waxhaw, NC — a breeder. Search engines and LLMs resolve an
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
  tagline: "Four breeds, raised at home and health tested",
  description:
    `${KENNEL.name} is a licensed ${KENNEL.postal.addressRegion} breeder of French Bulldogs, ` +
    "Golden Retrievers, Labrador Retrievers and German Shepherds. Every parent is health " +
    "tested, every puppy comes with a written health guarantee, and every claim on the site " +
    "links to the body that issued it.",
  url:
    process.env.NEXT_PUBLIC_SITE_URL?.replace(/\/$/, "") ??
    KENNEL.siteUrl.replace(/\/$/, ""),
  locale: "en_US",
  language: "en-US",
  themeColor: "#FAF7F2",

  twitter: {
    handle: "@pawhaven",
    creator: "@pawhaven",
  },

  organization: {
    legalName: KENNEL.legalName,
    addressLine1: KENNEL.postal.streetAddress,
    city: KENNEL.postal.addressLocality,
    state: KENNEL.postal.addressRegion,
    postalCode: KENNEL.postal.postalCode,
    country: KENNEL.postal.addressCountry,
    countryName: "United States",
    phone: KENNEL.phone,
    email: KENNEL.inboxEmail,
    geoLat: KENNEL.geo.latitude,
    geoLng: KENNEL.geo.longitude,
    foundingYear: "2021",
  },

  // Meta keywords do not rank, but they document intent for the team and are
  // the shortlist the breed hubs and page titles are actually written against.
  keywords: [
    "french bulldog puppies for sale",
    "golden retriever puppies for sale",
    "labrador retriever puppies",
    "german shepherd puppies",
    "health tested puppies",
    "licensed dog breeder",
    `dog breeder ${KENNEL.postal.addressRegion}`,
    `puppies for sale ${KENNEL.postal.addressLocality} ${KENNEL.postal.addressRegion}`,
    "AKC registered puppies",
    "USDA licensed breeder",
  ] as string[],
} as const;

/** Common metadata applied to every public page. */
export const baseMetadata: Metadata = {
  metadataBase: new URL(SITE.url),
  title: {
    default: `${SITE.name} · ${SITE.tagline}`,
    template: `%s · ${SITE.name}`,
  },
  description: SITE.description,
  applicationName: SITE.name,
  generator: "Next.js",
  keywords: SITE.keywords,
  category: "Dog breeder",
  authors: [{ name: SITE.organization.legalName, url: SITE.url }],
  publisher: SITE.organization.legalName,
  creator: SITE.organization.legalName,

  alternates: {
    canonical: "/",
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
    areaServed: KENNEL.serviceArea.map((name) => ({
      "@type": "State",
      name,
    })),
    knowsAbout: [
      ...BREED_PROGRAMS.map((b) => b.breed),
      "Canine health testing",
      "OFA screening",
      "Embark DNA panels",
      "Puppy socialisation",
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
    sameAs: [
      `https://instagram.com/${KENNEL.name.toLowerCase()}`,
      `https://facebook.com/${KENNEL.name.toLowerCase()}`,
    ],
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
