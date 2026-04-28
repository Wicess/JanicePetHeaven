interface Stat {
  value: string;
  label: string;
  hint?: string;
}

/**
 * Light, calm trust strip. Four numbers laid out across a cream band, no
 * dark theme, no scroll-driven scale. Drop-in replacement for ImpactBand
 * on the redesigned homepage.
 */
export function ImpactStrip({ stats }: { stats: Stat[] }) {
  return (
    <section className="border-y border-ink/10 bg-cream-100">
      <div className="container py-12 md:py-16">
        <div className="grid gap-8 sm:grid-cols-2 lg:grid-cols-4">
          {stats.map((s) => (
            <div key={s.label} className="flex flex-col gap-1.5">
              <span className="text-xs uppercase tracking-[0.16em] text-ink-muted">
                {s.label}
              </span>
              <span className="font-display text-4xl tracking-tight md:text-5xl">
                {s.value}
              </span>
              {s.hint ? (
                <span className="text-xs text-ink-muted">{s.hint}</span>
              ) : null}
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
