"use client";

import * as React from "react";
import { useRouter, usePathname, useSearchParams } from "next/navigation";
import { Search } from "lucide-react";
import {
  SIZE_OPTIONS,
  ENERGY_OPTIONS,
  SEX_OPTIONS,
  type PetFilters,
} from "@/lib/pet-filters";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Tag } from "@/components/ui/tag";
import { Button } from "@/components/ui/button";

interface Props {
  filters: PetFilters;
  /** total before paging — purely for the apply button */
  totalCount: number;
  onAfterApply?: () => void;
}

export function PetFiltersPanel({ filters, totalCount, onAfterApply }: Props) {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();

  // Local state mirrors URL on mount and when URL changes
  const [local, setLocal] = React.useState<PetFilters>(filters);
  React.useEffect(() => setLocal(filters), [filters]);

  const update = <K extends keyof PetFilters>(key: K, value: PetFilters[K]) =>
    setLocal((s) => ({ ...s, [key]: value }));

  const toggleInArray = (key: "sizes" | "energies", value: string) =>
    setLocal((s) => {
      const arr = s[key];
      return {
        ...s,
        [key]: arr.includes(value)
          ? arr.filter((v) => v !== value)
          : [...arr, value],
      };
    });

  const apply = () => {
    const params = new URLSearchParams(searchParams.toString());
    const set = (key: string, value: string | undefined | null) => {
      if (!value) params.delete(key);
      else params.set(key, value);
    };

    set("q", local.q || null);
    set("zip", local.zip || null);
    set("sex", local.sex || null);
    set("size", local.sizes.length ? local.sizes.join(",") : null);
    set("energy", local.energies.length ? local.energies.join(",") : null);
    set("ageMin", local.ageMin !== null ? String(local.ageMin) : null);
    set("ageMax", local.ageMax !== null ? String(local.ageMax) : null);
    set("kids", local.kids ? "YES" : null);
    set("dogs", local.dogs ? "YES" : null);
    set("cats", local.cats ? "YES" : null);
    set("houseTrained", local.houseTrained ? "true" : null);
    set("specialNeeds", local.specialNeeds ? "true" : null);
    params.delete("page"); // reset paging
    router.push(`${pathname}?${params.toString()}`);
    onAfterApply?.();
  };

  const clearAll = () => {
    router.push(pathname);
    onAfterApply?.();
  };

  return (
    <form
      onSubmit={(e) => {
        e.preventDefault();
        apply();
      }}
      className="flex flex-col gap-7"
    >
      <div className="grid gap-2">
        <Label htmlFor="q">Search</Label>
        <div className="relative">
          <Search
            className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-ink-muted"
            aria-hidden
          />
          <Input
            id="q"
            value={local.q}
            onChange={(e) => update("q", e.target.value)}
            placeholder="Breed, name, color…"
            className="pl-9"
          />
        </div>
      </div>

      <div className="grid gap-2">
        <Label htmlFor="zip">Location</Label>
        <Input
          id="zip"
          value={local.zip}
          onChange={(e) => update("zip", e.target.value)}
          inputMode="numeric"
          placeholder="ZIP code"
        />
      </div>

      <div className="grid gap-2">
        <Label>Size</Label>
        <div className="flex flex-wrap gap-2">
          {SIZE_OPTIONS.map((s) => (
            <Tag
              key={s.value}
              active={local.sizes.includes(s.value)}
              onClick={() => toggleInArray("sizes", s.value)}
            >
              {s.label}
            </Tag>
          ))}
        </div>
      </div>

      <div className="grid gap-2">
        <Label>Energy</Label>
        <div className="flex flex-wrap gap-2">
          {ENERGY_OPTIONS.map((e) => (
            <Tag
              key={e.value}
              active={local.energies.includes(e.value)}
              onClick={() => toggleInArray("energies", e.value)}
            >
              {e.label}
            </Tag>
          ))}
        </div>
      </div>

      <div className="grid gap-2">
        <Label>Sex</Label>
        <div className="flex flex-wrap gap-2">
          {SEX_OPTIONS.map((s) => (
            <Tag
              key={s.value}
              active={local.sex === s.value}
              onClick={() =>
                update("sex", local.sex === s.value ? null : s.value)
              }
            >
              {s.label}
            </Tag>
          ))}
        </div>
      </div>

      <div className="grid gap-2">
        <Label>Age</Label>
        <div className="grid grid-cols-2 gap-2">
          <Input
            value={local.ageMin ?? ""}
            onChange={(e) =>
              update(
                "ageMin",
                e.target.value === "" ? null : Number(e.target.value),
              )
            }
            inputMode="numeric"
            placeholder="Min (mo)"
          />
          <Input
            value={local.ageMax ?? ""}
            onChange={(e) =>
              update(
                "ageMax",
                e.target.value === "" ? null : Number(e.target.value),
              )
            }
            inputMode="numeric"
            placeholder="Max (mo)"
          />
        </div>
      </div>

      <div className="grid gap-3">
        <Label>Compatibility</Label>
        <div className="grid gap-2 text-sm">
          <Checkbox
            label="Good with kids"
            checked={local.kids}
            onChange={(v) => update("kids", v)}
          />
          <Checkbox
            label="Good with dogs"
            checked={local.dogs}
            onChange={(v) => update("dogs", v)}
          />
          <Checkbox
            label="Good with cats"
            checked={local.cats}
            onChange={(v) => update("cats", v)}
          />
          <Checkbox
            label="House-trained"
            checked={local.houseTrained}
            onChange={(v) => update("houseTrained", v)}
          />
          <Checkbox
            label="Special needs only"
            checked={local.specialNeeds}
            onChange={(v) => update("specialNeeds", v)}
          />
        </div>
      </div>

      <div className="flex flex-col gap-2 pt-2">
        <Button type="submit">Show {totalCount} dogs</Button>
        <Button type="button" variant="ghost" onClick={clearAll}>
          Clear all
        </Button>
      </div>
    </form>
  );
}

function Checkbox({
  label,
  checked,
  onChange,
}: {
  label: string;
  checked: boolean;
  onChange: (v: boolean) => void;
}) {
  return (
    <label className="flex cursor-pointer items-center gap-3">
      <input
        type="checkbox"
        checked={checked}
        onChange={(e) => onChange(e.target.checked)}
        className="h-4 w-4 cursor-pointer rounded border-ink/20 text-ink accent-ink focus:ring-2 focus:ring-ink"
      />
      <span className="text-ink">{label}</span>
    </label>
  );
}
