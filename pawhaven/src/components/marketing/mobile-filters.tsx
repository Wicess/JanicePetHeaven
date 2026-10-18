"use client";

import * as React from "react";
import Link from "next/link";
import { SlidersHorizontal } from "lucide-react";
import { Sheet } from "@/components/ui/sheet";
import { PetFiltersPanel } from "@/components/marketing/pet-filters-panel";
import { SortSelect } from "@/components/marketing/sort-select";
import type { PetFilters } from "@/lib/pet-filters";
import { cn } from "@/lib/utils";

/**
 * Everything that refines the list, behind one button, below lg.
 *
 * On a phone the breed strip, the sort select and the active-filter chips sat
 * stacked above the grid along with the filter button, so the first puppy was
 * a full screen and a half down. They all live in this sheet now; the page
 * shows one sticky bar and then the dogs.
 */
export function MobileFilters({
  filters,
  totalCount,
  activeCount,
  breeds,
  breedTotal,
}: {
  filters: PetFilters;
  totalCount: number;
  activeCount: number;
  breeds: { breed: string; count: number }[];
  /** Unfiltered number available, for the "All breeds" chip. */
  breedTotal: number;
}) {
  const [open, setOpen] = React.useState(false);
  const close = () => setOpen(false);
  const activeBreed = filters.q.toLowerCase();

  const chip = (isActive: boolean) =>
    cn(
      "inline-flex items-center rounded-full border px-3.5 py-1.5 text-sm font-medium transition",
      isActive
        ? "border-ink bg-ink text-cream-50"
        : "border-ink/15 text-ink-muted hover:border-ink/40 hover:text-ink",
    );

  return (
    <>
      <button
        type="button"
        onClick={() => setOpen(true)}
        aria-haspopup="dialog"
        className="inline-flex h-11 flex-1 items-center justify-center gap-2 rounded-full bg-ink px-5 text-sm font-medium text-cream-50 transition hover:bg-ink/90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ink focus-visible:ring-offset-2 focus-visible:ring-offset-cream-50 sm:flex-none lg:hidden"
      >
        <SlidersHorizontal className="h-4 w-4" aria-hidden />
        Filter &amp; sort
        {activeCount > 0 ? (
          <span className="grid h-5 min-w-5 place-items-center rounded-full bg-cream-50 px-1.5 text-[11px] font-semibold text-ink">
            {activeCount}
          </span>
        ) : null}
      </button>

      <Sheet
        open={open}
        onOpenChange={setOpen}
        side="left"
        title="Filter & sort"
        description="Refine the dogs you see."
      >
        <div className="flex flex-col gap-7">
          {breeds.length > 0 ? (
            <div className="grid gap-2">
              <p className="text-sm font-medium text-ink">Breed</p>
              <div className="flex flex-wrap gap-2">
                <Link
                  href="/adopt"
                  onClick={close}
                  aria-current={!activeBreed}
                  className={chip(!activeBreed)}
                >
                  All breeds
                  <span className="ml-1.5 font-mono text-[11px] opacity-70">
                    {breedTotal}
                  </span>
                </Link>
                {breeds.map((b) => {
                  const isActive = activeBreed === b.breed.toLowerCase();
                  return (
                    <Link
                      key={b.breed}
                      href={`/adopt?q=${encodeURIComponent(b.breed)}`}
                      onClick={close}
                      aria-current={isActive}
                      className={chip(isActive)}
                    >
                      {b.breed}
                      <span className="ml-1.5 font-mono text-[11px] opacity-70">
                        {b.count}
                      </span>
                    </Link>
                  );
                })}
              </div>
            </div>
          ) : null}

          <div className="grid gap-2" onChange={close}>
            <p className="text-sm font-medium text-ink">Sort by</p>
            <SortSelect value={filters.sort} />
          </div>

          <div className="border-t border-ink/10 pt-7">
            <PetFiltersPanel
              filters={filters}
              totalCount={totalCount}
              onAfterApply={close}
            />
          </div>
        </div>
      </Sheet>
    </>
  );
}
