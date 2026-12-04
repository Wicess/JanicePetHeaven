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
/**
 * The details an admin can change in /admin/settings (stored in the
 * KennelSettings table). These are the fallbacks used until a value is saved
 * there. `live` holds the current values: lib/kennel-settings.ts refreshes it
 * from the database, and the getters on KENNEL below read it, so every page,
 * email and PDF picks up an edit without a deploy.
 */
export const KENNEL_DEFAULTS = {
  legalName: "Janice Pet Heaven",
  // Blank until an admin saves the real values in /admin/settings. A blank
  // value counts as a placeholder (see isKennelPlaceholder), so nothing is
  // printed — no invented licence, phone or address ever reaches a visitor.
  usdaLicence: "",
  statePermit: "",
  phone: "+1 (517) 855-9854",
  postal: {
    streetAddress: "",
    addressLocality: "",
    addressRegion: "",
    postalCode: "",
    addressCountry: "US",
  },
  /** No defaults: a profile is shown only once an admin saves its URL. */
  socials: {
    instagram: null,
    facebook: null,
    tiktok: null,
    youtube: null,
    x: null,
  } as Record<SocialKey, string | null>,
};

export const SOCIAL_KEYS = ["instagram", "facebook", "tiktok", "youtube", "x"] as const;
export type SocialKey = (typeof SOCIAL_KEYS)[number];

type EditableKennel = typeof KENNEL_DEFAULTS;

let live: EditableKennel = KENNEL_DEFAULTS;

/** Called by lib/kennel-settings.ts with the saved row (nulls = default). */
export function applyKennelSettings(
  row: {
    legalName?: string | null;
    usdaLicence?: string | null;
    statePermit?: string | null;
    phone?: string | null;
    streetAddress?: string | null;
    addressLocality?: string | null;
    addressRegion?: string | null;
    postalCode?: string | null;
    instagramUrl?: string | null;
    facebookUrl?: string | null;
    tiktokUrl?: string | null;
    youtubeUrl?: string | null;
    xUrl?: string | null;
  } | null,
) {
  const d = KENNEL_DEFAULTS;
  const pick = (v: string | null | undefined, fallback: string) =>
    v && v.trim() ? v.trim() : fallback;
  live = {
    legalName: pick(row?.legalName, d.legalName),
    usdaLicence: pick(row?.usdaLicence, d.usdaLicence),
    statePermit: pick(row?.statePermit, d.statePermit),
    phone: pick(row?.phone, d.phone),
    postal: {
      streetAddress: pick(row?.streetAddress, d.postal.streetAddress),
      addressLocality: pick(row?.addressLocality, d.postal.addressLocality),
      addressRegion: pick(row?.addressRegion, d.postal.addressRegion),
      postalCode: pick(row?.postalCode, d.postal.postalCode),
      addressCountry: "US",
    },
    socials: {
      instagram: row?.instagramUrl?.trim() || null,
      facebook: row?.facebookUrl?.trim() || null,
      tiktok: row?.tiktokUrl?.trim() || null,
      youtube: row?.youtubeUrl?.trim() || null,
      x: row?.xUrl?.trim() || null,
    },
  };
}

export const KENNEL = {
  name: "Janice Pet Heaven",
  get legalName() {
    return live.legalName;
  },
  domain: "janicepetheaven.com",
  siteUrl: process.env.NEXT_PUBLIC_SITE_URL ?? "https://janicepetheaven.com",

  get address() {
    const p = live.postal;
    const regionZip = [p.addressRegion, p.postalCode].filter((x) => x.trim()).join(" ");
    return [p.streetAddress, p.addressLocality, regionZip].filter((x) => x.trim()).join(", ");
  },
  get phone() {
    return live.phone;
  },

  /**
   * Structured address + coordinates for LocalBusiness schema.
   *
   * Proximity is roughly 55% of local ranking weight, so these must be the
   * real premises — not an approximation and not a different state. Get the
   * coordinates by dropping a pin on Google Maps at the actual address.
   */
  get postal() {
    return live.postal;
  },
  /**
   * Coordinates of the premises, for LocalBusiness schema and the
   * straight-line delivery distances on the state pages. Null until the real
   * location is known: a guessed pin would place the business somewhere it is
   * not, and every "N miles from us" figure would be invented.
   */
  geo: null as { latitude: number; longitude: number } | null,

  /**
   * Where we deliver: all 50 states and DC. The state pages under
   * /puppies-for-sale/[state] are generated from src/lib/locations.ts and must
   * only ever list places we genuinely ship to — narrowing delivery means
   * removing states there, not just editing this sentence.
   */
  serviceArea: ["United States"],

  /**
   * How a puppy reaches a buyer. Read by the breed FAQs, the state pages and
   * the LocalBusiness schema, so the delivery promise is stated once.
   * Fees are quoted per puppy in the information pack, never on the site,
   * because they move with fuel and airfare.
   */
  delivery: {
    /** Straight-line miles under which we drive the puppy ourselves. */
    groundMaxMiles: 600,
    methods: {
      pickup: "Collection in person at our home, by appointment",
      ground:
        "Accompanied ground delivery — a staff member drives the puppy to your door, with stops every 2–3 hours",
      flightNanny:
        "Flight nanny — a person flies with the puppy in the cabin, under the seat in front, and hands over at your nearest major airport",
    },
    /** Never cargo: it is the riskiest way to move a puppy and brachycephalic breeds die in it. */
    neverCargo: true,
  },

  /**
   * Whether prices appear in public pages and structured data.
   *
   * Off: each puppy's price goes out only in the emailed information pack (the
   * enquiry funnel this site was built around). On: breed FAQs state the live
   * price range and each puppy's Product schema carries its price — which is
   * what AI answers to "how much does a Cavapoo cost" quote, and what Google
   * requires for product rich results. A business decision, so one switch.
   */
  publishPrices: true,

  // Enquiries land here; the buyer is copied on their own pack. Set
  // KENNEL_INBOX_EMAIL / KENNEL_FROM_EMAIL to override (Brevo sender).
  inboxEmail: process.env.KENNEL_INBOX_EMAIL ?? "sales@janicepetheaven.com",
  fromEmail: process.env.KENNEL_FROM_EMAIL ?? "Janice Pet Heaven <sales@janicepetheaven.com>",
  fraudEmail: process.env.KENNEL_INBOX_EMAIL ?? "sales@janicepetheaven.com",

  /**
   * Profiles that are genuinely ours — Google Business Profile, Instagram,
   * Facebook, TikTok, AKC Marketplace, Good Dog. Empty until confirmed: each
   * one strengthens the entity search and AI engines resolve, but a wrong one
   * merges us with someone else. Built from the social URLs saved in
   * /admin/settings, so it is empty until an admin enters them.
   */
  get sameAs(): string[] {
    return SOCIAL_KEYS.map((k) => live.socials[k]).filter((u): u is string => !!u);
  },

  /** Saved social profile URLs, in display order; unset ones are omitted. */
  get socials(): { key: SocialKey; href: string }[] {
    return SOCIAL_KEYS.flatMap((key) => {
      const href = live.socials[key];
      return href ? [{ key, href }] : [];
    });
  },

  get usdaLicence() {
    return live.usdaLicence;
  },
  get statePermit() {
    return live.statePermit;
  },

  /**
   * Relative to /public/brand/. The PDF header is near-black, so this must be
   * a reversed (light-on-dark) PNG. If the file is missing the pack falls back
   * to a typeset wordmark, which is why no placeholder is set here — a dark
   * logo on a dark band reads as a broken document.
   */
  logoFile: "janicepetheaven-logo-light.png",
};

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
const PLACEHOLDER_KEYS = ["usdaLicence", "statePermit", "phone", "address"] as const;

/** A detail is a placeholder while it is blank (nothing saved in /admin/settings). */
export function unreplacedKennelPlaceholders(): string[] {
  return PLACEHOLDER_KEYS.filter((key) =>
    key === "address"
      ? !live.postal.streetAddress.trim() || !homeBase()
      : !String(live[key] ?? "").trim(),
  );
}

/**
 * "City, ST" once an admin has saved the town and state, otherwise null.
 * Every sentence that names where the puppies are raised reads this and
 * falls back to location-free wording, so the site never states a home town
 * it does not have.
 */
export function homeBase(): string | null {
  const { addressLocality: city, addressRegion: region } = live.postal;
  return city.trim() && region.trim() ? `${city.trim()}, ${region.trim()}` : null;
}

/**
 * True while an editable kennel detail still holds its scaffolded value.
 * Machine-readable outputs (schema, llms.txt, FAQ answers that feed FAQPage
 * markup) read this so they never present a placeholder as a verifiable fact.
 */
export function isKennelPlaceholder(
  key: "usdaLicence" | "statePermit" | "phone" | "address",
): boolean {
  return unreplacedKennelPlaceholders().includes(key);
}

/**
 * The licence line for anything a person reads (pages, emails, the PDF), or
 * null while the USDA licence and state permit are still placeholders. A
 * licence number is a claim a buyer can look up; one we do not hold must
 * never be printed.
 */
export function licenceLine(sep = " · "): string | null {
  const parts = [
    isKennelPlaceholder("usdaLicence") ? null : `USDA ${KENNEL.usdaLicence}`,
    isKennelPlaceholder("statePermit") ? null : KENNEL.statePermit,
  ].filter((p): p is string => Boolean(p));
  return parts.length ? parts.join(sep) : null;
}

/** The phone number once saved in /admin/settings, otherwise null. */
export function publicPhone(): string | null {
  return isKennelPlaceholder("phone") ? null : KENNEL.phone;
}

/** Phone and street address for footers, or null while they are placeholders. */
export function contactLines(): string[] {
  return [
    isKennelPlaceholder("phone") ? null : KENNEL.phone,
    isKennelPlaceholder("address") ? null : KENNEL.address,
  ].filter((p): p is string => Boolean(p));
}
