import {
  ListSkeleton,
  PageHeaderSkeleton,
  StatRowSkeleton,
  TabStripSkeleton,
} from "@/components/admin/admin-skeletons";

/**
 * Reservations list.
 *
 * The slowest admin list: rows, five tab counts, a money aggregate and the
 * refund-window count all run in one parallel batch, so the page cannot paint
 * until the slowest of eight queries returns.
 */
export default function ReservationsLoading() {
  return (
    <div className="container py-10 md:py-14">
      <PageHeaderSkeleton />
      <StatRowSkeleton count={3} />
      <TabStripSkeleton count={5} />
      <ListSkeleton rows={8} />
    </div>
  );
}
