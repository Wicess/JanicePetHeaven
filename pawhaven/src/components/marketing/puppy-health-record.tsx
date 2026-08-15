import { DEPOSIT_REFUND_DAYS } from "@/lib/pricing";

export type HealthEvent = {
  date: Date;
  title: string;
  body: string | null;
};

/**
 * Dated medical history on the left, guarantees on the right.
 *
 * Events come from the real VaccinationRecord and MedicalRecord rows, so this
 * section is empty rather than fabricated when a puppy has no records yet —
 * an obviously incomplete record is more trustworthy than a suspiciously
 * complete one.
 */
export function PuppyHealthRecord({
  petName,
  events,
}: {
  petName: string;
  events: HealthEvent[];
}) {
  const guarantees = [
    {
      title: "10-day health guarantee",
      body: "Have your vet check them within 10 days. Any congenital problem found, and you choose: full refund, or we cover treatment up to the purchase price.",
      tone: "bg-sage-light",
    },
    {
      title: "2-year genetic guarantee",
      body: "Covers hereditary conditions diagnosed before their second birthday, including spine and cardiac.",
      tone: "bg-cream-200",
    },
    {
      title: "Lifetime take-back",
      body: "If you ever cannot keep them — at any age, for any reason — they come back to us. No fee, no judgement, no questions.",
      tone: "bg-teal-soft",
    },
    {
      title: `Deposit refundable ${DEPOSIT_REFUND_DAYS} days`,
      body: "Change your mind within two weeks of reserving and the deposit comes back in full, automatically. No restocking fee, no admin charge.",
      tone: "bg-terracotta-light",
    },
  ];

  return (
    <section className="border-t border-ink/10 bg-cream-100">
      <div className="container py-16 md:py-24">
        <span className="text-xs font-bold uppercase tracking-[0.2em] text-ink-muted">
          {petName}&rsquo;s record
        </span>
        <h2 className="mt-3 max-w-3xl font-display text-4xl leading-[1.05] tracking-tight md:text-5xl lg:text-6xl">
          Everything a vet has done, dated.
        </h2>

        <div className="mt-12 grid gap-8 lg:grid-cols-[1.35fr_1fr] lg:gap-12">
          {events.length > 0 ? (
            <ol className="rounded-3xl border border-cream-300 bg-cream-50 px-6 md:px-8">
              {events.map((event, i) => (
                <li
                  key={`${event.title}-${i}`}
                  className={`flex flex-col gap-1 py-5 sm:flex-row sm:gap-6 ${
                    i < events.length - 1 ? "border-b border-cream-200" : ""
                  }`}
                >
                  <time
                    dateTime={event.date.toISOString()}
                    className="flex-shrink-0 pt-0.5 text-[11px] font-bold uppercase tracking-[0.12em] text-ink-muted sm:w-28"
                  >
                    {new Intl.DateTimeFormat("en-US", {
                      day: "numeric",
                      month: "short",
                      year: "numeric",
                    }).format(event.date)}
                  </time>
                  <div>
                    <h3 className="font-semibold">{event.title}</h3>
                    {event.body ? (
                      <p className="mt-1 text-sm leading-relaxed text-ink-muted">
                        {event.body}
                      </p>
                    ) : null}
                  </div>
                </li>
              ))}
            </ol>
          ) : (
            <div className="rounded-3xl border border-dashed border-ink/15 bg-cream-50 p-8 text-ink-muted">
              <p className="font-medium text-ink">
                No vet records published yet.
              </p>
              <p className="mt-2 text-sm leading-relaxed">
                {petName}&rsquo;s first vaccinations and wellness exam will be
                added here as they happen, each with the clinic and the vet
                licence number so you can verify them. Ask us for the current
                position and we&rsquo;ll send what exists today.
              </p>
            </div>
          )}

          <ul className="flex flex-col gap-3">
            {guarantees.map((g) => (
              <li key={g.title} className={`rounded-3xl p-6 ${g.tone}`}>
                <h3 className="font-display text-xl leading-tight tracking-tight">
                  {g.title}
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-ink-soft">
                  {g.body}
                </p>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </section>
  );
}
