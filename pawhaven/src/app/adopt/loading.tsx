import { Skeleton } from "@/components/ui/skeleton";

export default function Loading() {
  return (
    <main className="grain flex-1">
      <header className="border-b border-ink/10">
        <div className="container py-12 md:py-16">
          <Skeleton className="h-4 w-20 rounded-full" />
          <Skeleton className="mt-4 h-16 w-2/3 max-w-3xl" />
          <Skeleton className="mt-3 h-16 w-1/2 max-w-2xl" />
          <Skeleton className="mt-6 h-5 w-72" />
        </div>
      </header>
      <section className="container py-10 md:py-14">
        <div className="grid gap-10 lg:grid-cols-[280px_1fr] lg:gap-14">
          <aside className="hidden lg:block">
            <Skeleton className="h-[640px] rounded-3xl" />
          </aside>
          <div>
            <div className="flex justify-between">
              <Skeleton className="h-10 w-40 rounded-full" />
              <Skeleton className="h-10 w-56 rounded-2xl" />
            </div>
            <ul className="mt-8 grid gap-6 sm:grid-cols-2 xl:grid-cols-3">
              {Array.from({ length: 6 }).map((_, i) => (
                <li
                  key={i}
                  className="overflow-hidden rounded-3xl border border-ink/10"
                >
                  <Skeleton className="aspect-[4/5] rounded-none" />
                  <div className="space-y-3 p-5">
                    <Skeleton className="h-6 w-1/2" />
                    <Skeleton className="h-4 w-2/3" />
                    <Skeleton className="h-4 w-1/3" />
                  </div>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </section>
    </main>
  );
}
