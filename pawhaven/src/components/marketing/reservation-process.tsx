import { KENNEL } from "@/lib/kennel";
import { DEPOSIT_REFUND_DAYS } from "@/lib/pricing";

/**
 * The five-step reservation flow, on a dark band.
 *
 * The headline does the work: no money changes hands until step three, and
 * even then it is refundable. Buyers who have read a scam warning are looking
 * for exactly this — a seller who does not want money on first contact.
 */
export function ReservationProcess({ petName }: { petName: string }) {
  const steps = [
    {
      n: "01",
      title: "Apply",
      body: "Two minutes, free. Home setup, hours alone, other pets. No card required and nothing is charged.",
      badge: "Free",
    },
    {
      n: "02",
      title: "Video call",
      body: `A twenty-minute call where you meet ${petName} and their mother live. We ask you questions too — this goes both ways.`,
      badge: "Free",
    },
    {
      n: "03",
      title: "Reserve",
      body: `You e-sign the contract, then pay the reservation deposit by card or bank. It sits in escrow and is refundable for ${DEPOSIT_REFUND_DAYS} days.`,
      badge: "Deposit · escrow",
    },
    {
      n: "04",
      title: "Vet & handover",
      body: `Independent vet exam 72 hours before pickup. Collect in person, or we hand-deliver by road. The microchip transfers to you.`,
      badge: "Balance due",
    },
    {
      n: "05",
      title: "After homecoming",
      body: "Check-ins at 3 days, 3 weeks and 3 months. 10-day health guarantee, 2-year genetic guarantee, lifetime take-back.",
      badge: "Lifetime",
    },
  ];

  return (
    <section className="bg-ink text-cream-50">
      <div className="container py-16 md:py-24">
        <div className="flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between lg:gap-16">
          <div className="max-w-3xl">
            <span className="text-xs font-bold uppercase tracking-[0.2em] text-terracotta-light">
              The process
            </span>
            <h2 className="mt-3 font-display text-4xl leading-[1.05] tracking-tight md:text-5xl lg:text-6xl">
              Five steps. No money changes hands until step three.
            </h2>
          </div>
          <p className="max-w-sm text-sm leading-relaxed text-sage">
            Average time from application to homecoming: 18 days. You can stop
            at any point before step three at no cost, and the deposit in step
            three is refundable for 14 days.
          </p>
        </div>

        <ol className="mt-12 grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
          {steps.map((step) => (
            <li
              key={step.n}
              className="flex flex-col rounded-3xl border border-ink-soft bg-ink-soft/40 p-6"
            >
              <span className="font-display text-4xl leading-none tracking-tight text-terracotta">
                {step.n}
              </span>
              <h3 className="mt-3 font-display text-xl tracking-tight">
                {step.title}
              </h3>
              <p className="mt-2 flex-1 text-sm leading-relaxed text-sage">
                {step.body}
              </p>
              <span className="mt-5 w-fit rounded-full bg-ink-soft px-3 py-1.5 text-[10px] font-bold uppercase tracking-[0.15em]">
                {step.badge}
              </span>
            </li>
          ))}
        </ol>

        <p className="mt-10 text-sm text-sage">
          Questions before you start? Call us on{" "}
          <a
            href={`tel:${KENNEL.phone.replace(/[^\d+]/g, "")}`}
            className="font-semibold text-cream-50 underline-offset-4 hover:underline"
          >
            {KENNEL.phone}
          </a>
          . Visits to {KENNEL.address.split(",").slice(-2).join(",").trim()} are
          by appointment — we want you to come.
        </p>
      </div>
    </section>
  );
}
