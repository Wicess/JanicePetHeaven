import {
  ListSkeleton,
  PageHeaderSkeleton,
} from "@/components/admin/admin-skeletons";

export default function Loading() {
  return (
    <div className="container py-10 md:py-14">
      <PageHeaderSkeleton />
      <ListSkeleton rows={6} />
    </div>
  );
}
