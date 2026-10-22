import { cn } from "@/lib/utils";

export function PageHero({
  eyebrow,
  title,
  accent,
  description,
  align = "left",
  children,
}: {
  eyebrow?: string;
  title: React.ReactNode;
  accent?: string;
  description?: React.ReactNode;
  align?: "left" | "center";
  children?: React.ReactNode;
}) {
  return (
    <header className="border-b border-ink/10">
      <div
        className={cn(
          "container py-10 md:py-14",
          align === "center" ? "text-center" : "",
        )}
      >
        {eyebrow ? (
          <span className="inline-flex items-center gap-2 rounded-full border border-ink/10 bg-cream-50 px-3 py-1 text-xs uppercase tracking-[0.18em] text-ink-muted">
            <span className="h-1.5 w-1.5 rounded-full bg-terracotta" />
            {eyebrow}
          </span>
        ) : null}
        <h1
          className={cn(
            // Fluid on phones: a flat 48px ran long titles to 7 lines at 360px.
            "mt-6 font-display text-[clamp(2.25rem,10vw,3rem)] leading-[0.98] tracking-tight sm:text-5xl sm:leading-[0.95] md:text-7xl",
            align === "center" ? "mx-auto max-w-4xl" : "max-w-4xl",
          )}
        >
          {title}
          {accent ? (
            <>
              {" "}
              <em className="italic text-terracotta">{accent}</em>
            </>
          ) : null}
        </h1>
        {description ? (
          <p
            className={cn(
              "mt-4 text-base text-ink-muted md:mt-6 md:text-lg lg:text-xl",
              align === "center" ? "mx-auto max-w-2xl" : "max-w-2xl",
            )}
          >
            {description}
          </p>
        ) : null}
        {children ? <div className="mt-8">{children}</div> : null}
      </div>
    </header>
  );
}
