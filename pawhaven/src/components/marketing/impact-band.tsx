interface Stat {
  value: string;
  label: string;
  hint?: string;
}

export function ImpactBand({ stats }: { stats: Stat[] }) {
  return (
    <section className="bg-ink text-cream-50">
      <div className="container py-16 md:py-20">
        <div className="grid gap-10 md:grid-cols-[1fr_2fr] md:items-end">
          <div>
            <span className="text-xs uppercase tracking-[0.18em] text-cream-100/60">
              Impact
            </span>
            <h2 className="mt-3 font-display text-4xl leading-[0.95] tracking-tight md:text-5xl">
              Numbers we&apos;re proud of.
            </h2>
          </div>
          <dl className="grid gap-px overflow-hidden rounded-3xl bg-cream-100/10 sm:grid-cols-2 lg:grid-cols-4">
            {stats.map((s) => (
              <div key={s.label} className="flex flex-col gap-2 bg-ink p-6">
                <dt className="text-xs uppercase tracking-[0.16em] text-cream-100/60">
                  {s.label}
                </dt>
                <dd className="font-display text-5xl tracking-tight">
                  {s.value}
                </dd>
                {s.hint ? (
                  <p className="text-xs text-cream-100/60">{s.hint}</p>
                ) : null}
              </div>
            ))}
          </dl>
        </div>
      </div>
    </section>
  );
}
