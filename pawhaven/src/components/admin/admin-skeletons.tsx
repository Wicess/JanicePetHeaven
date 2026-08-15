import { Skeleton } from "@/components/ui/skeleton";
import { cn } from "@/lib/utils";

/**
 * Loading geometry for the admin panel.
 *
 * Every measurement here is copied from the real component it stands in for —
 * `rounded-3xl`, `border-ink/10`, `bg-cream-50`, `p-6`, the 9×9 icon circle,
 * the `text-5xl` stat figure. A skeleton whose boxes are a different size to
 * the content that replaces them makes the page jump on settle, which reads as
 * slower than showing nothing at all.
 *
 * If a real component's padding or radius changes, change it here too.
 */

export function PageHeaderSkeleton({
  actions = 0,
}: {
  /** Number of header buttons to reserve space for. */
  actions?: number;
}) {
  return (
    <header className="flex flex-wrap items-end justify-between gap-6">
      <div>
        <Skeleton className="h-3 w-14 rounded-full" />
        <Skeleton className="mt-3 h-10 w-64 md:h-12 md:w-80" />
        <Skeleton className="mt-3 h-4 w-72" />
      </div>
      {actions > 0 ? (
        <div className="flex flex-wrap gap-2">
          {Array.from({ length: actions }).map((_, i) => (
            <Skeleton key={i} className="h-11 w-36 rounded-full" />
          ))}
        </div>
      ) : null}
    </header>
  );
}

/** Mirrors the dashboard's `Stat` card exactly. */
export function StatCardSkeleton() {
  return (
    <div className="rounded-3xl border border-ink/10 bg-cream-50 p-6">
      <div className="flex items-center justify-between">
        <Skeleton className="h-3 w-24 rounded-full" />
        <Skeleton className="h-9 w-9 rounded-full" />
      </div>
      <Skeleton className="mt-4 h-12 w-20" />
      <Skeleton className="mt-2 h-3 w-32 rounded-full" />
    </div>
  );
}

export function StatRowSkeleton({ count = 4 }: { count?: number }) {
  return (
    <section
      className={cn(
        "mt-10 grid gap-4 sm:grid-cols-2",
        count === 3 ? "lg:grid-cols-3" : "lg:grid-cols-4",
      )}
    >
      {Array.from({ length: count }).map((_, i) => (
        <StatCardSkeleton key={i} />
      ))}
    </section>
  );
}

/** Mirrors the dashboard's `Panel`. */
export function PanelSkeleton({ rows = 4 }: { rows?: number }) {
  return (
    <section className="rounded-3xl border border-ink/10 bg-cream-50 p-6 md:p-7">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <Skeleton className="h-9 w-9 rounded-full" />
          <Skeleton className="h-6 w-40" />
        </div>
        <Skeleton className="h-4 w-20 rounded-full" />
      </div>
      <div className="mt-5 grid gap-3">
        {Array.from({ length: rows }).map((_, i) => (
          <Skeleton key={i} className="h-16 rounded-2xl" />
        ))}
      </div>
    </section>
  );
}

/** The filter/tab strip that sits above every admin list. */
export function TabStripSkeleton({ count = 5 }: { count?: number }) {
  return (
    <nav className="mt-8 flex flex-wrap gap-2">
      {Array.from({ length: count }).map((_, i) => (
        <Skeleton key={i} className="h-9 w-28 rounded-full" />
      ))}
    </nav>
  );
}

/**
 * The responsive law applies to loading too: a table at `lg+` and stacked
 * cards below. Showing a table skeleton on a phone promises a layout that
 * never arrives.
 */
export function ListSkeleton({ rows = 8 }: { rows?: number }) {
  return (
    <>
      <div className="mt-8 hidden overflow-hidden rounded-3xl border border-ink/10 bg-white lg:block">
        <div className="border-b border-ink/10 px-4 py-3">
          <Skeleton className="h-3 w-full max-w-md rounded-full" />
        </div>
        <div className="divide-y divide-ink/5">
          {Array.from({ length: rows }).map((_, i) => (
            <div key={i} className="flex items-center gap-4 px-4 py-4">
              <Skeleton className="h-4 w-24 rounded-full" />
              <Skeleton className="h-4 w-32 rounded-full" />
              <Skeleton className="h-4 flex-1 rounded-full" />
              <Skeleton className="h-6 w-24 rounded-full" />
              <Skeleton className="h-4 w-20 rounded-full" />
            </div>
          ))}
        </div>
      </div>

      <ul className="mt-8 space-y-3 lg:hidden">
        {Array.from({ length: Math.min(rows, 4) }).map((_, i) => (
          <li
            key={i}
            className="rounded-3xl border border-ink/10 bg-white p-5"
          >
            <div className="flex items-start justify-between gap-3">
              <div className="flex-1">
                <Skeleton className="h-3 w-20 rounded-full" />
                <Skeleton className="mt-2 h-7 w-32" />
                <Skeleton className="mt-2 h-4 w-40 rounded-full" />
              </div>
              <Skeleton className="h-6 w-24 rounded-full" />
            </div>
            <Skeleton className="mt-4 h-8 w-28" />
            <Skeleton className="mt-4 h-11 w-full rounded-full" />
          </li>
        ))}
      </ul>
    </>
  );
}

/** Two-column detail: content stack on the left, operator panel on the right. */
export function DetailSkeleton() {
  return (
    <div className="mt-8 grid gap-6 lg:grid-cols-[1fr_400px]">
      <div className="space-y-6">
        {Array.from({ length: 3 }).map((_, i) => (
          <section
            key={i}
            className="rounded-3xl border border-ink/10 bg-white p-6"
          >
            <Skeleton className="h-6 w-48" />
            <div className="mt-4 grid gap-2.5">
              {Array.from({ length: 4 }).map((_, j) => (
                <Skeleton key={j} className="h-4 w-full rounded-full" />
              ))}
            </div>
          </section>
        ))}
      </div>
      <aside>
        <div className="rounded-3xl border border-ink/10 bg-white p-6">
          <div className="flex items-start justify-between gap-4">
            <Skeleton className="h-6 w-28" />
            <Skeleton className="h-6 w-24 rounded-full" />
          </div>
          <Skeleton className="mt-4 h-4 w-full rounded-full" />
          <Skeleton className="mt-6 h-32 rounded-2xl" />
          <Skeleton className="mt-4 h-12 w-full rounded-xl" />
        </div>
      </aside>
    </div>
  );
}
