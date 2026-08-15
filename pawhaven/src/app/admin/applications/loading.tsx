import {
  ListSkeleton,
  PageHeaderSkeleton,
  TabStripSkeleton,
} from "@/components/admin/admin-skeletons";

export default function ApplicationsLoading() {
  return (
    <div className="container py-10 md:py-14">
      <PageHeaderSkeleton />
      <TabStripSkeleton count={5} />
      <ListSkeleton rows={8} />
    </div>
  );
}
