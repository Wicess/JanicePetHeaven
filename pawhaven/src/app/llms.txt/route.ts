import { businessFacts } from "@/lib/business-facts";
import { refreshKennelSettings } from "@/lib/kennel-settings";
import { refreshBreedPrograms } from "@/lib/breed-programs-store";
import { SITE } from "@/lib/seo";
import { BREED_PROGRAMS } from "@/lib/breed-programs";
import { DELIVERY_STATES } from "@/lib/locations";
import { GUIDES } from "@/lib/guides";
import { getFaq } from "@/lib/faq";
import { db } from "@/lib/db";
import { petPath } from "@/lib/pet-path";
import { KENNEL } from "@/lib/kennel";
import { formatCurrency, formatPetAge } from "@/lib/utils";

/**
 * /llms.txt — a plain-language map of the site for AI assistants and agents.
 *
 * Google has said it does not use this file, so it is not a ranking lever.
 * It costs nothing, some assistants and agent tools do read it, and it states
 * the facts an answer engine needs (what we sell, where we deliver, how to
 * verify us) in one fetch. Built from the same config as the pages, so it
 * cannot contradict them.
 */
export const revalidate = 3600;

export async function GET() {
  await Promise.all([refreshKennelSettings(), refreshBreedPrograms()]);
  const f = businessFacts();
  const u = (path: string) => `${SITE.url}${path}`;

  /* Facts come from lib/business-facts only. Placeholder licence, phone and
     street address are null there and left out. The puppies below are read
     live from the catalogue (confirmed by the owner, 2026-12-04), so a sold
     puppy or a price change leaves this file within the hour. */
  const available = await db.pet
    .findMany({
      where: { status: "AVAILABLE" },
      select: { slug: true, name: true, breedPrimary: true, color: true, sex: true, ageMonths: true, adoptionFeeCents: true },
      orderBy: [{ breedPrimary: "asc" }, { name: "asc" }],
    })
    .catch(() => []);
  const lines = [
    `# ${f.name} — ${f.breeds.join(", ")} puppies for sale`,
    "",
    `> ${SITE.description}`,
    "",
    "## Key facts",
    `- Business: ${f.legalName && f.legalName !== f.name ? `${f.name} (${f.legalName})` : f.name}, ${f.url}`,
    `- Breeds: ${f.breeds.join(", ")}`,
    f.base ? `- Based in: ${f.base}; visits by appointment` : "- Visits: by appointment",
    `- Delivery: ${f.delivery.area}. Within about ${f.delivery.groundMaxMiles} miles by staff-driven ground delivery; further by flight nanny (a person flies with the puppy in the cabin). ${f.delivery.neverCargo ? "Never shipped as air cargo. " : ""}${f.delivery.feeNote}`,
    `- Payment: pay in full, or a ${f.deposit.percent}% down payment reserves a puppy; refundable for ${f.deposit.refundableDays} days, balance due at handover`,
    `- Payment: ${f.paymentMethodsLine}`,
    `- Payment safety: ${f.paymentSafety}`,
    ...(f.usdaLicence ? [`- Licence: USDA Class A #${f.usdaLicence}${f.statePermit ? `; ${f.statePermit}` : ""}`] : []),
    `- Contact: ${[f.phone, f.email].filter(Boolean).join(" · ")}; report suspected fraud to ${f.fraudEmail}`,
    "",
    "## Breeds",
    ...BREED_PROGRAMS.map(
      (b) => `- [${b.breed} puppies for sale](${u(`/breeds/${b.slug}`)}): ${b.tagline} Parent tests: ${b.parentHealthTests.join(", ")}.`,
    ),
    "",
    ...(available.length
      ? [
          `## Puppies available now (${available.length})`,
          ...available.map((p) => {
            const sex = p.sex === "MALE" ? "boy" : p.sex === "FEMALE" ? "girl" : null;
            const facts = [p.breedPrimary, sex, p.ageMonths != null ? formatPetAge(p.ageMonths) : null, p.color]
              .filter(Boolean)
              .join(", ");
            const price = KENNEL.publishPrices && p.adoptionFeeCents > 0 ? `: ${formatCurrency(p.adoptionFeeCents)}` : "";
            return `- [${p.name}](${u(petPath(p))}) — ${facts}${price}`;
          }),
          "",
        ]
      : []),
    "## Buying",
    `- [All puppies for sale](${u("/adopt")}): every available puppy, filterable by breed, size and age`,
    `- [How buying a puppy works](${u("/adoption-process")})`,
    `- [FAQ and health guarantee](${u("/faq")})`,
    `- [Reserve a puppy](${u("/apply")})`,
    "",
    // The buyer FAQ in full, from the same source as /faq and the homepage:
    // guarantee terms, deposit, steps and scam checks are what assistants
    // get asked, and they quote this text rather than paraphrase a page.
    "## Common questions",
    ...getFaq().flatMap((g) => g.questions.map((q) => `- **${q.q}** ${q.a}`)),
    "",
    "## Buyer questions, answered",
    `- [All puppy guides](${u("/guides")})`,
    ...GUIDES.map(
      (g) => `- [${g.question}](${u(`/guides/${g.slug}`)}): ${g.answer}`,
    ),
    "",
    "## Delivery by state",
    `- [Puppies for sale by state](${u("/puppies-for-sale")})`,
    ...DELIVERY_STATES.map(
      (s) => `- [Puppies for sale in ${s.name}](${u(`/puppies-for-sale/${s.slug}`)})`,
    ),
    "",
    "## About",
    `- [About the breeder](${u("/about")})`,
    `- [Contact](${u("/contact")})`,
    "",
    "## Optional",
    `- [Sitemap](${u("/sitemap.xml")})`,
    "",
    `Generated ${new Date().toISOString().slice(0, 10)} from live data.`,
    "",
  ];

  return new Response(lines.join("\n"), {
    headers: {
      "Content-Type": "text/plain; charset=utf-8",
      // Served from the CDN; regenerated at most hourly (revalidate above).
      "Cache-Control": "public, max-age=3600, s-maxage=3600, stale-while-revalidate=86400",
    },
  });
}
