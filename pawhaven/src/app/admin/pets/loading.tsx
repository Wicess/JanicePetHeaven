import {
  ListSkeleton,
  PageHeaderSkeleton,
  TabStripSkeleton,
} from "@/components/admin/admin-skeletons";

export default function PetsLoading() {
  return (
    <div className="container py-10 md:py-14">
      <PageHeaderSkeleton actions={1} />
      <TabStripSkeleton count={6} />
      <ListSkeleton rows={10} />
    </div>
  );
}
