import {
  ListSkeleton,
  PageHeaderSkeleton,
} from "@/components/admin/admin-skeletons";

export default function EventsLoading() {
  return (
    <div className="container py-10 md:py-14">
      <PageHeaderSkeleton actions={1} />
      <ListSkeleton rows={6} />
    </div>
  );
}
