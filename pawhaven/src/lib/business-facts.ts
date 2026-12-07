import { KENNEL, homeBase, isKennelPlaceholder } from "@/lib/kennel";
import { BREED_PROGRAMS } from "@/lib/breed-programs";
import { DEPOSIT_PERCENT, DEPOSIT_REFUND_DAYS } from "@/lib/pricing";
import { PAYMENT_METHODS_LINE, paymentSafetyText } from "@/lib/payment-safety";

/**
 * The business facts that machine readers get: Organization/LocalBusiness
 * schema, /llms.txt and the FAQ answers that become FAQPage markup.
 *
 * Every value here comes from config the pages already render (KENNEL,
 * lib/pricing, lib/payment-safety, the breed programs). Nothing is invented,
 * and a detail that is still a scaffolded placeholder (licence, permit, phone,
 * street address — see unreplacedKennelPlaceholders) is returned as null so it
 * is left out rather than published to AI engines as a verifiable fact.
 *
 * Deliberately absent: founding year, review ratings, customer counts and
 * any health or licence claim the data cannot prove. Search engines and AI
 * answer engines treat those as trust signals, and in puppy sales an
 * unverifiable one reads exactly like a scam listing.
 */
export function businessFacts() {
  const postal = KENNEL.postal;
  const addressVerified = !isKennelPlaceholder("address");
  return {
    name: KENNEL.name,
    legalName: KENNEL.legalName,
    domain: KENNEL.domain,
    url: KENNEL.siteUrl.replace(/\/$/, ""),
    breeds: BREED_PROGRAMS.map((b) => b.breed),
    /** Town and state the site names as home — null until saved in /admin/settings. */
    locality: postal.addressLocality || null,
    region: postal.addressRegion || null,
    base: homeBase(),
    /** Street-level address only once it is the real premises. */
    streetAddress: addressVerified ? postal.streetAddress : null,
    postalCode: addressVerified ? postal.postalCode : null,
    phone: isKennelPlaceholder("phone") ? null : KENNEL.phone,
    usdaLicence: isKennelPlaceholder("usdaLicence") ? null : KENNEL.usdaLicence,
    statePermit: isKennelPlaceholder("statePermit") ? null : KENNEL.statePermit,
    email: KENNEL.inboxEmail,
    fraudEmail: KENNEL.fraudEmail,
    sameAs: [...KENNEL.sameAs],
    delivery: {
      area: "All 50 US states and Washington, DC",
      groundMaxMiles: KENNEL.delivery.groundMaxMiles,
      ...KENNEL.delivery.methods,
      neverCargo: KENNEL.delivery.neverCargo,
      feeNote:
        "Delivery is quoted per puppy in the information pack, before you pay anything; collecting in person is free.",
    },
    deposit: {
      /** Down payment as a share of the price; paying in full is the other option. */
      percent: DEPOSIT_PERCENT,
      refundableDays: DEPOSIT_REFUND_DAYS,
    },
    paymentMethodsLine: PAYMENT_METHODS_LINE,
    paymentSafety: paymentSafetyText(),
    publishPrices: KENNEL.publishPrices,
  };
}

export type BusinessFacts = ReturnType<typeof businessFacts>;

/** "by phone" or "by phone on (555) …" — never a placeholder number. */
export function confirmByPhone(): string {
  const { phone } = businessFacts();
  return phone ? `by phone on ${phone}` : "by phone";
}

/**
 * The one-line description used for meta description, Open Graph and the
 * Organization schema. Only states what the site's own config backs.
 */
export function siteDescription(): string {
  const f = businessFacts();
  const breeds =
    f.breeds.length > 1
      ? `${f.breeds.slice(0, -1).join(", ")} and ${f.breeds.at(-1)}`
      : (f.breeds[0] ?? "");
  return (
    `${f.usdaLicence ? "USDA-licensed breeder of" : "Breeder of"} ${breeds} puppies${f.base ? ` in ${f.base}` : ""}, ` +
    "delivering to all 50 states by staff-driven ground transport or an in-cabin flight nanny — never air cargo. " +
    "Deposits by bank transfer, Zelle or cheque only."
  );
}
