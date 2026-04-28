import { Skeleton } from "@/components/ui/skeleton";

export default function Loading() {
  return (
    <main className="grain flex-1">
      <div className="container py-24 md:py-32">
        <Skeleton className="h-6 w-40 rounded-full" />
        <div className="mt-8 space-y-4">
          <Skeleton className="h-16 w-2/3 max-w-3xl" />
          <Skeleton className="h-16 w-1/2 max-w-2xl" />
        </div>
        <div className="mt-10 flex gap-3">
          <Skeleton className="h-12 w-32 rounded-full" />
          <Skeleton className="h-12 w-32 rounded-full" />
        </div>
        <div className="mt-16 grid gap-6 md:grid-cols-3">
          <Skeleton className="h-44 rounded-3xl" />
          <Skeleton className="h-44 rounded-3xl" />
          <Skeleton className="h-44 rounded-3xl" />
        </div>
      </div>
    </main>
  );
}
