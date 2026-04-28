import { Skeleton } from "@/components/ui/skeleton";

export default function Loading() {
  return (
    <main className="grain flex-1">
      <div className="container py-12">
        <Skeleton className="h-5 w-40" />
        <div className="mt-8 grid gap-12 lg:grid-cols-[1.05fr_1fr] lg:gap-16">
          <Skeleton className="aspect-[4/5] rounded-[2rem]" />
          <div className="space-y-6">
            <div className="flex gap-3">
              <Skeleton className="h-6 w-24 rounded-full" />
              <Skeleton className="h-6 w-32 rounded-full" />
            </div>
            <Skeleton className="h-20 w-3/4" />
            <Skeleton className="h-5 w-1/2" />
            <Skeleton className="h-32" />
            <Skeleton className="h-48 rounded-3xl" />
          </div>
        </div>
      </div>
    </main>
  );
}
