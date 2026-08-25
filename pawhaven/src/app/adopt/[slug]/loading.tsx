import { Skeleton } from "@/components/ui/skeleton";

export default function Loading() {
  return (
    <main className="grain flex-1">
      <div className="container py-12">
        <Skeleton className="h-5 w-40" />
        {/* Geometry mirrors the real hero: equal columns, square gallery,
            same 30rem cap below lg, same 68px thumbnail strip. A skeleton that
            reserves a different shape makes the page jump the moment it
            settles. */}
        <div className="mt-8 grid items-start gap-10 lg:grid-cols-2 lg:gap-14">
          <div className="mx-auto w-full max-w-[30rem] space-y-3 lg:max-w-none">
            <Skeleton className="aspect-square rounded-[2rem]" />
            <div className="flex gap-2 overflow-hidden">
              {Array.from({ length: 6 }).map((_, i) => (
                <Skeleton key={i} className="h-[68px] w-[68px] flex-shrink-0 rounded-xl" />
              ))}
            </div>
          </div>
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
