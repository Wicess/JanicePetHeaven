"use client";

import { useRouter, usePathname, useSearchParams } from "next/navigation";
import { Select } from "@/components/ui/select";
import { SORT_OPTIONS, type SortValue } from "@/lib/pet-filters";

export function SortSelect({ value }: { value: SortValue }) {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();

  return (
    <Select
      value={value}
      aria-label="Sort"
      onChange={(e) => {
        const params = new URLSearchParams(searchParams.toString());
        const next = e.target.value;
        if (next === "newest") params.delete("sort");
        else params.set("sort", next);
        params.delete("page");
        router.push(`${pathname}?${params.toString()}`);
      }}
      className="w-full md:w-56"
    >
      {SORT_OPTIONS.map((o) => (
        <option key={o.value} value={o.value}>
          {o.label}
        </option>
      ))}
    </Select>
  );
}
