import { PageHero } from "@/components/marketing/page-hero";

export interface LegalSection {
  title: string;
  body: React.ReactNode;
}

export function LegalPage({
  eyebrow,
  title,
  accent,
  description,
  updated,
  sections,
}: {
  eyebrow: string;
  title: string;
  accent?: string;
  description?: string;
  updated: string;
  sections: LegalSection[];
}) {
  return (
    <main className="grain flex-1">
      <PageHero
        eyebrow={eyebrow}
        title={title}
        accent={accent}
        description={description}
      />

      <section className="container py-10 md:py-14">
        <div className="mx-auto max-w-3xl">
          <p className="text-xs uppercase tracking-[0.18em] text-ink-muted">
            Last updated · {updated}
          </p>
          <div className="mt-12 flex flex-col gap-12">
            {sections.map((s) => (
              <section key={s.title}>
                <h2 className="font-display text-2xl leading-tight tracking-tight md:text-3xl">
                  {s.title}
                </h2>
                <div className="mt-4 flex flex-col gap-4 leading-relaxed text-ink">
                  {s.body}
                </div>
              </section>
            ))}
          </div>
        </div>
      </section>
    </main>
  );
}
