"use client";

import * as React from "react";
import { SlidersHorizontal } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Sheet } from "@/components/ui/sheet";
import { PetFiltersPanel } from "@/components/marketing/pet-filters-panel";
import type { PetFilters } from "@/lib/pet-filters";

export function MobileFilters({
  filters,
  totalCount,
  activeCount,
}: {
  filters: PetFilters;
  totalCount: number;
  activeCount: number;
}) {
  const [open, setOpen] = React.useState(false);
  return (
    <>
      <Button
        type="button"
        variant="outline"
        onClick={() => setOpen(true)}
        className="lg:hidden"
      >
        <SlidersHorizontal className="h-4 w-4" />
        Filters
        {activeCount > 0 ? (
          <span className="grid h-5 min-w-5 place-items-center rounded-full bg-ink px-1.5 text-[11px] font-semibold text-cream-50">
            {activeCount}
          </span>
        ) : null}
      </Button>

      <Sheet
        open={open}
        onOpenChange={setOpen}
        side="left"
        title="Filters"
        description="Refine the dogs you see."
      >
        <PetFiltersPanel
          filters={filters}
          totalCount={totalCount}
          onAfterApply={() => setOpen(false)}
        />
      </Sheet>
    </>
  );
}
