"use client";

import { useRouter, usePathname, useSearchParams } from "next/navigation";
import { Tag } from "@/components/ui/tag";
import {
  SIZE_OPTIONS,
  ENERGY_OPTIONS,
  SEX_OPTIONS,
  type PetFilters,
} from "@/lib/pet-filters";

interface Chip {
  label: string;
  onRemove: () => void;
}

export function ActiveFilters({ filters }: { filters: PetFilters }) {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();

  const labelOf = (
    list: readonly { value: string; label: string }[],
    v: string,
  ) => list.find((o) => o.value === v)?.label ?? v;

  const dropParam = (key: string) => {
    const params = new URLSearchParams(searchParams.toString());
    params.delete(key);
    params.delete("page");
    router.push(`${pathname}?${params.toString()}`);
  };

  const dropFromList = (key: string, value: string) => {
    const params = new URLSearchParams(searchParams.toString());
    const current = params.get(key)?.split(",").filter(Boolean) ?? [];
    const next = current.filter((v) => v !== value);
    if (next.length) params.set(key, next.join(","));
    else params.delete(key);
    params.delete("page");
    router.push(`${pathname}?${params.toString()}`);
  };

  const chips: Chip[] = [];

  if (filters.q)
    chips.push({ label: `“${filters.q}”`, onRemove: () => dropParam("q") });
  if (filters.zip)
    chips.push({
      label: `ZIP ${filters.zip}`,
      onRemove: () => dropParam("zip"),
    });
  if (filters.sex)
    chips.push({
      label: labelOf(SEX_OPTIONS, filters.sex),
      onRemove: () => dropParam("sex"),
    });
  filters.sizes.forEach((s) =>
    chips.push({
      label: labelOf(SIZE_OPTIONS, s),
      onRemove: () => dropFromList("size", s),
    }),
  );
  filters.energies.forEach((e) =>
    chips.push({
      label: `${labelOf(ENERGY_OPTIONS, e)} energy`,
      onRemove: () => dropFromList("energy", e),
    }),
  );
  if (filters.ageMin !== null)
    chips.push({
      label: `Age ≥ ${filters.ageMin}mo`,
      onRemove: () => dropParam("ageMin"),
    });
  if (filters.ageMax !== null)
    chips.push({
      label: `Age ≤ ${filters.ageMax}mo`,
      onRemove: () => dropParam("ageMax"),
    });
  if (filters.kids)
    chips.push({
      label: "Good with kids",
      onRemove: () => dropParam("kids"),
    });
  if (filters.dogs)
    chips.push({
      label: "Good with dogs",
      onRemove: () => dropParam("dogs"),
    });
  if (filters.cats)
    chips.push({
      label: "Good with cats",
      onRemove: () => dropParam("cats"),
    });
  if (filters.houseTrained)
    chips.push({
      label: "House-trained",
      onRemove: () => dropParam("houseTrained"),
    });
  if (filters.specialNeeds)
    chips.push({
      label: "Special needs",
      onRemove: () => dropParam("specialNeeds"),
    });

  if (!chips.length) return null;
  return (
    <div className="flex flex-wrap gap-2">
      {chips.map((c, i) => (
        <Tag key={`${c.label}-${i}`} active removable onRemove={c.onRemove}>
          {c.label}
        </Tag>
      ))}
      <button
        type="button"
        onClick={() => router.push(pathname)}
        className="text-sm text-ink-muted underline-offset-4 hover:text-ink hover:underline"
      >
        Clear all
      </button>
    </div>
  );
}
