import { Skeleton } from "@/components/ui/skeleton";
import { DetailSkeleton } from "@/components/admin/admin-skeletons";

export default function ReservationDetailLoading() {
  return (
    <div className="container py-10 md:py-14">
      <Skeleton className="h-4 w-32 rounded-full" />
      <header className="mt-4 flex flex-wrap items-start justify-between gap-4">
        <div>
          <Skeleton className="h-3 w-24 rounded-full" />
          <Skeleton className="mt-3 h-10 w-56 md:h-12 md:w-64" />
          <Skeleton className="mt-2 h-4 w-64" />
        </div>
        <Skeleton className="h-7 w-32 rounded-full" />
      </header>
      <DetailSkeleton />
    </div>
  );
}
