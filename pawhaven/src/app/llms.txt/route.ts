import { KENNEL } from "@/lib/kennel";
import { refreshKennelSettings } from "@/lib/kennel-settings";
import { refreshBreedPrograms } from "@/lib/breed-programs-store";
import { SITE } from "@/lib/seo";
import { BREED_PROGRAMS } from "@/lib/breed-programs";
import { DELIVERY_STATES } from "@/lib/locations";
import { getBreedStats } from "@/lib/breed-stats";
import { GUIDES } from "@/lib/guides";
import { getFaq } from "@/lib/faq";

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
  const stats = await getBreedStats();
  const base = `${KENNEL.postal.addressLocality}, ${KENNEL.postal.addressRegion}`;
  const u = (path: string) => `${SITE.url}${path}`;

  const lines = [
    `# ${KENNEL.name} — French Bulldog, Cavapoo & Poodle puppies for sale`,
    "",
    `> ${SITE.description}`,
    "",
    "## Key facts",
    `- Breeds: ${BREED_PROGRAMS.map((b) => `${b.breed} (${stats.get(b.breed)?.count ?? 0} available now)`).join(", ")}`,
    `- Location: raised at home in ${base}; visits by appointment`,
    `- Delivery: all 50 states and DC. Within about ${KENNEL.delivery.groundMaxMiles} miles by staff-driven ground delivery; further by flight nanny (puppy flies in the cabin). Never shipped as air cargo. In-person pickup available.`,
    `- Health: every parent tested before breeding; each puppy has vet records and a written health guarantee`,
    `- Licence: USDA Class A #${KENNEL.usdaLicence}; ${KENNEL.statePermit}`,
    `- Payment: a refundable deposit reserves a puppy; payment details are only ever sent from an @${KENNEL.domain} address and confirmed by phone`,
    `- Contact: ${KENNEL.phone} · ${KENNEL.inboxEmail}`,
    "",
    "## Breeds",
    ...BREED_PROGRAMS.map(
      (b) => `- [${b.breed} puppies for sale](${u(`/breeds/${b.slug}`)}): ${b.tagline} Parent tests: ${b.parentHealthTests.join(", ")}.`,
    ),
    "",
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
    ...getFaq(stats).flatMap((g) => g.questions.map((q) => `- **${q.q}** ${q.a}`)),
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
    headers: { "Content-Type": "text/plain; charset=utf-8" },
  });
}
