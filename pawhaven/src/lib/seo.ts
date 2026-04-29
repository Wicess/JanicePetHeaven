import type { Metadata } from "next";

export const SITE = {
  name: "AdoptSphere",
  shortName: "AdoptSphere",
  tagline: "A kinder way to find your dog",
  description:
    "AdoptSphere is a U.S. dog adoption network — search every adoptable dog, apply in minutes, and meet your match. Foster, volunteer, donate, or shop supplies that fund rescue.",
  url:
    process.env.NEXT_PUBLIC_SITE_URL?.replace(/\/$/, "") ??
    "http://localhost:3000",
  locale: "en_US",
  language: "en-US",
  themeColor: "#FAF7F2",

  twitter: {
    handle: "@adoptsphere",
    creator: "@adoptsphere",
  },

  organization: {
    legalName: "AdoptSphere, Inc.",
    addressLine1: "4205 South Lamar",
    city: "Austin",
    state: "TX",
    postalCode: "78704",
    country: "US",
    countryName: "United States",
    phone: "+1-512-555-0135",
    email: "hello@adoptsphere.example",
    geoLat: 30.2406,
    geoLng: -97.793,
    foundingYear: "2021",
  },

  // US-focused keywords; meta keywords are deprecated for ranking but still
  // surface in some referrers, internal search, and accessible documentation.
  keywords: [
    "dog adoption",
    "puppy adoption",
    "rescue dogs",
    "adopt a dog near me",
    "dog rescue United States",
    "Texas dog rescue",
    "Austin dog adoption",
    "foster a dog",
    "pet adoption application",
    "dogs available for adoption",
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
  category: "Pet adoption",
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
    "geo.region": "US-TX",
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

  const organization = {
    "@context": "https://schema.org",
    "@type": ["NGO", "AnimalShelter", "Organization"],
    name: SITE.name,
    legalName: SITE.organization.legalName,
    alternateName: ["AdoptSphere Rescue", "AdoptSphere Adoption"],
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
    areaServed: {
      "@type": "Country",
      name: "United States",
    },
    knowsAbout: [
      "Dog adoption",
      "Puppy care",
      "Animal rescue",
      "Foster networks",
      "Veterinary care",
    ],
    sameAs: [
      "https://instagram.com/adoptsphere",
      "https://facebook.com/adoptsphere",
    ],
  };

  const website = {
    "@context": "https://schema.org",
    "@type": "WebSite",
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
