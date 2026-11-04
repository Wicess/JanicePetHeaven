import * as React from "react";
import Link from "next/link";
import { ChevronDown } from "lucide-react";
import { cn } from "@/lib/utils";

/* The WHAM admin vocabulary: white cards on zinc, violet accents, tabular
   numbers. Server components — no client JS for any of these. */

export const BAR_COLORS = ["#1F6A78", "#94A584", "#E2725B", "#C95A45", "#3F8C9B", "#2A2924", "#B7C4A6", "#F2A78F"];

export function PageHeader({
  eyebrow,
  title,
  description,
  actions,
}: {
  eyebrow: string;
  title: string;
  description?: React.ReactNode;
  actions?: React.ReactNode;
}) {
  return (
    <header className="flex flex-wrap items-end justify-between gap-4">
      <div className="min-w-0">
        <p className="text-xs uppercase tracking-[0.18em] text-ink-muted">{eyebrow}</p>
        <h1 className="mt-1.5 font-display text-3xl tracking-tight text-ink sm:text-4xl md:text-5xl">{title}</h1>
        {description ? <p className="mt-2 max-w-2xl text-sm text-ink-muted">{description}</p> : null}
      </div>
      {actions ? <div className="flex flex-wrap items-center gap-2">{actions}</div> : null}
    </header>
  );
}

export function Card({
  title,
  icon,
  action,
  children,
  className,
  bodyClassName,
}: {
  title?: React.ReactNode;
  icon?: React.ReactNode;
  action?: React.ReactNode;
  children: React.ReactNode;
  className?: string;
  bodyClassName?: string;
}) {
  return (
    <section className={cn("overflow-hidden rounded-2xl border border-ink/10 bg-cream-50 shadow-[0_1px_2px_rgba(0,0,0,0.04)]", className)}>
      {title ? (
        <div className="flex items-center justify-between gap-3 border-b border-ink/[0.06] px-5 py-3.5 sm:px-6">
          <h2 className="flex items-center gap-2 font-display text-lg tracking-tight text-ink">
            {icon ? <span className="grid size-7 place-items-center rounded-lg bg-teal-soft text-teal">{icon}</span> : null}
            {title}
          </h2>
          {action}
        </div>
      ) : null}
      <div className={cn("p-5 sm:p-6", bodyClassName)}>{children}</div>
    </section>
  );
}

export function Delta({ value, previous, invert }: { value: number; previous: number; invert?: boolean }) {
  if (!previous && !value) return <span className="rounded-full bg-cream-200 px-2 py-0.5 text-[11px] font-semibold text-ink-muted">—</span>;
  const pct = previous ? ((value - previous) / previous) * 100 : 100;
  const up = pct >= 0;
  const good = invert ? !up : up;
  return (
    <span
      className={cn(
        "rounded-full px-2 py-0.5 text-[11px] font-semibold tabular-nums",
        good ? "bg-sage/30 text-ink" : "bg-terracotta/15 text-terracotta-dark",
      )}
      title={`Previous period: ${previous.toLocaleString("en-US", { maximumFractionDigits: 1 })}`}
    >
      {up ? "▲" : "▼"} {Math.abs(pct).toFixed(pct > -10 && pct < 10 ? 1 : 0)}%
    </span>
  );
}

const TONES = {
  indigo: "bg-teal-soft text-teal",
  emerald: "bg-sage/30 text-ink",
  violet: "bg-teal-soft text-teal",
  amber: "bg-terracotta/10 text-terracotta-dark",
  sky: "bg-cream-200 text-ink",
  rose: "bg-terracotta/10 text-terracotta-dark",
} as const;

export function KpiCard({
  label,
  value,
  previous,
  format = "number",
  sub,
  icon,
  tone = "indigo",
  href,
}: {
  label: string;
  value: number;
  previous?: number;
  format?: "number" | "percent";
  sub?: React.ReactNode;
  icon?: React.ReactNode;
  tone?: keyof typeof TONES;
  href?: string;
}) {
  const shown = format === "percent" ? `${value.toFixed(1)}%` : value.toLocaleString("en-US");
  const body = (
    <div className="h-full rounded-2xl border border-ink/10 bg-cream-50 p-5 shadow-[0_1px_2px_rgba(0,0,0,0.04)] transition hover:-translate-y-0.5 hover:shadow-md">
      <div className="flex items-start justify-between gap-2">
        <span className={cn("grid size-9 place-items-center rounded-xl", TONES[tone])}>{icon}</span>
        {previous !== undefined ? <Delta value={value} previous={previous} /> : null}
      </div>
      <p className="mt-3 font-display text-2xl tabular-nums tracking-tight text-ink sm:mt-4 sm:text-3xl">{shown}</p>
      <p className="mt-0.5 text-sm font-semibold text-ink-soft">{label}</p>
      {sub ? <p className="mt-1 text-xs text-ink-muted/80">{sub}</p> : null}
    </div>
  );
  return href ? <Link href={href} className="block focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal rounded-2xl">{body}</Link> : body;
}

export function BarList({
  rows,
  empty = "No data yet for this period.",
  valueLabel = "views",
  format,
}: {
  rows: { label: string; value: number; secondary?: string; href?: string }[];
  empty?: string;
  valueLabel?: string;
  format?: (label: string) => React.ReactNode;
}) {
  if (!rows.length) return <p className="text-sm text-ink-muted/80">{empty}</p>;
  const max = Math.max(...rows.map((r) => r.value), 1);
  return (
    <ul className="grid gap-3">
      {rows.map((r, i) => (
        <li key={`${r.label}-${i}`}>
          <div className="flex items-baseline justify-between gap-3 text-sm">
            <span className="min-w-0 truncate font-medium text-ink" title={r.label}>
              {r.href ? (
                <a href={r.href} target="_blank" rel="noopener noreferrer" className="hover:text-teal hover:underline">
                  {format ? format(r.label) : r.label}
                </a>
              ) : format ? (
                format(r.label)
              ) : (
                r.label
              )}
            </span>
            <span className="flex-none tabular-nums text-ink-muted">
              <span className="font-semibold text-ink">{r.value.toLocaleString("en-US")}</span>
              <span className="sr-only"> {valueLabel}</span>
              {r.secondary ? <span className="ml-2 text-xs text-ink-muted/80">{r.secondary}</span> : null}
            </span>
          </div>
          <div className="mt-1.5 h-1 overflow-hidden rounded-full bg-cream-200">
            <div className="h-full rounded-full" style={{ width: `${(r.value / max) * 100}%`, background: BAR_COLORS[i % BAR_COLORS.length] }} />
          </div>
        </li>
      ))}
    </ul>
  );
}

export function PeriodControl({ value, options, base }: { value: string; options: { value: string; label: string }[]; base: string }) {
  return (
    <nav aria-label="Period" className="inline-flex rounded-lg border border-ink/10 bg-cream-50 p-1">
      {options.map((o) => (
        <Link
          key={o.value}
          href={`${base}?period=${o.value}`}
          aria-current={o.value === value ? "page" : undefined}
          className={cn(
            "rounded-md px-3 py-1.5 text-xs font-semibold transition",
            o.value === value ? "bg-ink text-white" : "text-ink-muted hover:bg-cream-200",
          )}
        >
          {o.label}
        </Link>
      ))}
    </nav>
  );
}

export function Collapsible({
  title,
  icon,
  count,
  defaultOpen,
  children,
}: {
  title: string;
  icon?: React.ReactNode;
  count?: number;
  defaultOpen?: boolean;
  children: React.ReactNode;
}) {
  return (
    <details open={defaultOpen} className="group overflow-hidden rounded-2xl border border-ink/10 bg-cream-50 shadow-[0_1px_2px_rgba(0,0,0,0.04)]">
      <summary className="flex cursor-pointer list-none items-center justify-between gap-3 px-5 py-4 sm:px-6 [&::-webkit-details-marker]:hidden">
        <span className="flex items-center gap-2 font-display text-lg tracking-tight text-ink">
          {icon ? <span className="grid size-7 place-items-center rounded-lg bg-teal-soft text-teal">{icon}</span> : null}
          {title}
          {count !== undefined ? <span className="rounded-full bg-cream-200 px-2 py-0.5 text-xs font-semibold text-ink-muted">{count}</span> : null}
        </span>
        <ChevronDown className="h-4 w-4 text-ink-muted/80 transition group-open:rotate-180" />
      </summary>
      <div className="border-t border-ink/[0.06] p-5 sm:p-6">{children}</div>
    </details>
  );
}

export function Table({ head, children }: { head: React.ReactNode[]; children: React.ReactNode }) {
  // Each cell is labelled with its column heading, so on phones (globals.css
  // .rtable) a row becomes a small card: the name across the top, the numbers
  // underneath with their labels. No sideways scrolling, nothing cut off.
  const labelled = React.Children.map(children, (row) =>
    React.isValidElement<{ children?: React.ReactNode }>(row)
      ? React.cloneElement(
          row,
          undefined,
          React.Children.map(row.props.children, (cell, i) =>
            React.isValidElement(cell)
              ? React.cloneElement(cell as React.ReactElement<Record<string, unknown>>, { "data-label": typeof head[i] === "string" ? head[i] : "" })
              : cell,
          ),
        )
      : row,
  );
  return (
    <div className="-mx-5 sm:-mx-6 sm:overflow-x-auto">
      <table className="rtable w-full text-sm sm:min-w-[520px]" style={{ ["--rt-cols" as string]: Math.max(1, head.length - 1) }}>
        <thead className="bg-cream-100/80 text-left text-[10px] font-bold uppercase tracking-wider text-ink-muted/80">
          <tr>
            {head.map((h, i) => (
              <th key={i} className={cn("px-5 py-2.5 sm:px-6", i > 0 && "text-right")}>
                {h}
              </th>
            ))}
          </tr>
        </thead>
        <tbody className="divide-y divide-ink/[0.06]">{labelled}</tbody>
      </table>
    </div>
  );
}
