import { licenceLine } from "@/lib/kennel";
import type { BreedProgramMeta } from "@/lib/breed-programs";

/**
 * "Don't take our word for it" — the four documents behind the claims.
 *
 * Each card points at an issuing body the buyer can check independently (the
 * USDA register, a chip database, OFA, the vet's own phone number) rather than
 * a PDF we could have typed ourselves. That distinction is the whole point.
 */
export function PuppyVerification({
  petName,
  microchipId,
  program,
}: {
  petName: string;
  microchipId: string | null;
  program?: BreedProgramMeta;
}) {
  const licence = licenceLine("\n");
  const all = [
    {
      n: "01",
      title: "Breeding licence",
      body: licence ?? "",
      link: "Look it up on the USDA public register",
      tone: "bg-cream-200",
    },
    {
      n: "02",
      title: `${petName}'s vet record`,
      body: "Full wellness exam, signed and dated by a licensed vet whose number is on the report.",
      link: "Call the clinic and quote the chip number",
      tone: "bg-teal-soft",
    },
    {
      n: "03",
      title: "Microchip registration",
      body: microchipId
        ? `${microchipId} — registered to us, transfers to you at pickup.`
        : "Fitted and registered before handover, then transferred into your name.",
      link: "Search the chip on AAHA's public lookup",
      tone: "bg-sage-light",
    },
    {
      n: "04",
      title: "Parent health testing",
      body: program
        ? `Both parents: ${program.parentHealthTests.join(" · ")}`
        : "Both parents are health tested to the breed club standard before any mating.",
      link: "Open the OFA and Embark result pages",
      tone: "bg-cream-200",
    },
  ];
  // The licence card only once a real licence is saved; renumber the rest.
  const cards = all
    .filter((c) => c.title !== "Breeding licence" || licence)
    .map((c, i) => ({ ...c, n: String(i + 1).padStart(2, "0") }));

  return (
    <section className="border-t border-ink/10 bg-cream-50">
      <div className="container py-16 md:py-24">
        <div className="flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between lg:gap-16">
          <div className="max-w-3xl">
            <span className="text-xs font-bold uppercase tracking-[0.2em] text-ink-muted">
              Don&rsquo;t take our word for it
            </span>
            <h2 className="mt-3 font-display text-4xl leading-[1.05] tracking-tight md:text-5xl lg:text-6xl">
              Every claim on this page has a document behind it.
            </h2>
          </div>
          <p className="max-w-sm text-sm leading-relaxed text-ink-muted">
            Open any of these before you send a cent. Each one links to the
            issuing body — {licence ? "the USDA register, " : ""}the microchip database, the OFA
            and Embark result pages — not to a PDF we typed up ourselves.
          </p>
        </div>

        <ul className="mt-12 grid gap-4 md:grid-cols-2 xl:grid-cols-4">
          {cards.map((card) => (
            <li
              key={card.n}
              className={`flex flex-col rounded-3xl p-6 md:p-7 ${card.tone}`}
            >
              <span className="text-[11px] font-bold tracking-[0.2em] text-ink-muted">
                {card.n}
              </span>
              <h3 className="mt-3 font-display text-2xl leading-tight tracking-tight">
                {card.title}
              </h3>
              <p className="mt-3 flex-1 whitespace-pre-line text-sm leading-relaxed text-ink-soft">
                {card.body}
              </p>
              <span className="mt-5 text-[13px] font-semibold text-terracotta-dark">
                {card.link} →
              </span>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
