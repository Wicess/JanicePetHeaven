import { Skeleton } from "@/components/ui/skeleton";
import { PageHeaderSkeleton } from "@/components/admin/admin-skeletons";

/**
 * Leads.
 *
 * This list renders as stacked cards at every breakpoint rather than a table,
 * so it gets its own skeleton instead of the shared `ListSkeleton`.
 */
export default function EnquiriesLoading() {
  return (
    <div className="container py-10 md:py-14">
      <PageHeaderSkeleton />
      <ul className="mt-10 space-y-4">
        {Array.from({ length: 5 }).map((_, i) => (
          <li
            key={i}
            className="rounded-3xl border border-ink/10 bg-cream-50 p-5 md:p-6"
          >
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div className="flex-1">
                <Skeleton className="h-6 w-48" />
                <Skeleton className="mt-2 h-4 w-64 rounded-full" />
              </div>
              <Skeleton className="h-6 w-28 rounded-full" />
            </div>
            <div className="mt-4 grid gap-2 sm:grid-cols-2">
              {Array.from({ length: 4 }).map((_, j) => (
                <Skeleton key={j} className="h-4 w-full rounded-full" />
              ))}
            </div>
            <div className="mt-4 flex justify-end gap-2 border-t border-cream-200 pt-4">
              <Skeleton className="h-9 w-36 rounded-full" />
              <Skeleton className="h-9 w-40 rounded-full" />
            </div>
          </li>
        ))}
      </ul>
    </div>
  );
}
