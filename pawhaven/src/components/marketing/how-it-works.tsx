import { Search, ClipboardList, Coffee, House } from "lucide-react";

const steps = [
  {
    n: "01",
    icon: Search,
    title: "Search",
    body: "Filter by breed, size, energy, and compatibility. Save searches and get alerts for new arrivals.",
  },
  {
    n: "02",
    icon: ClipboardList,
    title: "Apply",
    body: "A short multi-step form, autosaved as you go. Most applications take under 10 minutes.",
  },
  {
    n: "03",
    icon: Coffee,
    title: "Meet",
    body: "Visit in person or by video chat with the foster — no awkward shelter visits required.",
  },
  {
    n: "04",
    icon: House,
    title: "Bring home",
    body: "Sign your contract, pay the fee, and head home with a starter kit and a 3-day check-in plan.",
  },
];

export function HowItWorks() {
  return (
    <section className="border-t border-ink/10">
      <div className="container py-12 md:py-16">
        <div className="grid gap-10 md:grid-cols-[1fr_2fr] md:gap-16">
          <div>
            <span className="text-xs uppercase tracking-[0.18em] text-ink-muted">
              How adoption works
            </span>
            <h2 className="mt-3 font-display text-4xl leading-[0.95] tracking-tight md:text-5xl">
              Four steps,{" "}
              <em className="italic text-terracotta">no maze.</em>
            </h2>
            <p className="mt-5 max-w-md text-ink-muted">
              We took the long, paper-driven shelter process and rebuilt it
              around the only thing that matters — the moment your dog walks in
              the door.
            </p>
          </div>

          <ol className="grid gap-px overflow-hidden rounded-3xl border border-ink/10 bg-ink/10 sm:grid-cols-2 lg:grid-cols-4">
            {steps.map((s) => (
              <li
                key={s.n}
                className="flex flex-col gap-6 bg-cream-50 p-6 md:p-7"
              >
                <div className="flex items-center justify-between">
                  <span className="grid h-10 w-10 place-items-center rounded-full bg-cream-200 text-ink">
                    <s.icon className="h-4 w-4" aria-hidden />
                  </span>
                  <span className="font-mono text-xs uppercase tracking-[0.18em] text-ink-muted">
                    {s.n}
                  </span>
                </div>
                <div>
                  <p className="font-display text-2xl tracking-tight">
                    {s.title}
                  </p>
                  <p className="mt-2 text-sm text-ink-muted">{s.body}</p>
                </div>
              </li>
            ))}
          </ol>
        </div>
      </div>
    </section>
  );
}
