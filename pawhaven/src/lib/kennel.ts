/**
 * Single source of truth for the details a buyer uses to verify us.
 *
 * These appear on the puppy pages, in the emailed PDF pack, and in the site
 * footer. Keeping them in one place means a licence renewal or a phone change
 * is a one-line edit, and — more importantly — that the number printed on a
 * PDF a buyer keeps for months can never contradict the website.
 *
 * Replace these placeholders with your real registration details before
 * launch. Publishing a licence number you do not hold is a federal problem,
 * not a cosmetic one.
 */
export const KENNEL = {
  name: "PawHaven",
  legalName: "PawHaven Kennels LLC",
  domain: "pawhaven.com",
  siteUrl: process.env.NEXT_PUBLIC_SITE_URL ?? "https://pawhaven.com",

  address: "1140 Ridge Hollow Road, Waxhaw, NC 28173",
  phone: "(704) 555-0188",

  /**
   * Structured address + coordinates for LocalBusiness schema.
   *
   * Proximity is roughly 55% of local ranking weight, so these must be the
   * real premises — not an approximation and not a different state. Get the
   * coordinates by dropping a pin on Google Maps at the actual address.
   */
  postal: {
    streetAddress: "1140 Ridge Hollow Road",
    addressLocality: "Waxhaw",
    addressRegion: "NC",
    postalCode: "28173",
    addressCountry: "US",
  },
  // PLACEHOLDER — approximate centre of Waxhaw, NC, not the premises.
  geo: { latitude: 34.9246, longitude: -80.7434 },

  /** Where we will actually hand over or deliver a puppy. */
  serviceArea: [
    "North Carolina",
    "South Carolina",
    "Virginia",
    "Georgia",
    "Tennessee",
  ],

  // Enquiries land here; the buyer is copied on their own pack.
  inboxEmail: process.env.KENNEL_INBOX_EMAIL ?? "puppies@pawhaven.com",
  fromEmail: process.env.KENNEL_FROM_EMAIL ?? "PawHaven <puppies@pawhaven.com>",
  fraudEmail: "fraud@pawhaven.com",

  usdaLicence: "43-A-0912",
  statePermit: "NC kennel permit #NC-1188",

  /**
   * Relative to /public/brand/. The PDF header is near-black, so this must be
   * a reversed (light-on-dark) PNG. If the file is missing the pack falls back
   * to a typeset wordmark, which is why no placeholder is set here — a dark
   * logo on a dark band reads as a broken document.
   */
  logoFile: "pawhaven-logo-light.png",
} as const;

/**
 * Placeholder details that must not reach production.
 *
 * The licence numbers are the important ones. Every puppy page, the breed
 * hubs, the footer and the emailed PDF all publish them as verifiable proof,
 * and the whole trust argument of the site rests on a buyer being able to look
 * them up. Publishing a licence number you do not hold is a federal problem,
 * not a cosmetic one — so this fails loudly at startup rather than shipping
 * quietly.
 */
const PLACEHOLDERS: [string, string][] = [
  ["usdaLicence", "43-A-0912"],
  ["statePermit", "NC kennel permit #NC-1188"],
  ["phone", "(704) 555-0188"],
  ["address", "1140 Ridge Hollow Road, Waxhaw, NC 28173"],
];

export function unreplacedKennelPlaceholders(): string[] {
  return PLACEHOLDERS.filter(
    ([key, value]) => (KENNEL as Record<string, unknown>)[key] === value,
  ).map(([key]) => key);
}
