import {
  PageHeaderSkeleton,
  PanelSkeleton,
  StatRowSkeleton,
} from "@/components/admin/admin-skeletons";

/**
 * Dashboard loading state.
 *
 * This route runs five grouped/aggregate queries in parallel, against a Neon
 * instance that idle-suspends. A cold start here is seconds, not milliseconds,
 * and until now that was a blank screen.
 */
export default function AdminLoading() {
  return (
    <div className="container py-10 md:py-14">
      <PageHeaderSkeleton actions={2} />
      <StatRowSkeleton count={4} />
      <section className="mt-12 grid gap-8 lg:grid-cols-2">
        <PanelSkeleton rows={5} />
        <PanelSkeleton rows={4} />
      </section>
    </div>
  );
}
