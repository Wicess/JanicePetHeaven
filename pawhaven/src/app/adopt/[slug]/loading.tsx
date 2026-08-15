import { Skeleton } from "@/components/ui/skeleton";

export default function Loading() {
  return (
    <main className="grain flex-1">
      <div className="container py-12">
        <Skeleton className="h-5 w-40" />
        {/* Geometry mirrors the real hero: same column ratio, same square
            gallery, same 520px cap. A skeleton that reserves a different shape
            makes the page jump the moment it settles. */}
        <div className="mt-8 grid gap-10 lg:grid-cols-[0.85fr_1fr] lg:gap-14">
          <div className="w-full max-w-[520px] space-y-3">
            <Skeleton className="aspect-square rounded-[2rem]" />
            <div className="grid grid-cols-6 gap-2">
              {Array.from({ length: 6 }).map((_, i) => (
                <Skeleton key={i} className="aspect-square rounded-xl" />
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
