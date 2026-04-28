import type { Prisma } from "@prisma/client";

export const SIZE_OPTIONS = [
  { value: "TOY", label: "Toy" },
  { value: "SMALL", label: "Small" },
  { value: "MEDIUM", label: "Medium" },
  { value: "LARGE", label: "Large" },
  { value: "GIANT", label: "Giant" },
] as const;

export const ENERGY_OPTIONS = [
  { value: "LOW", label: "Low" },
  { value: "MEDIUM", label: "Medium" },
  { value: "HIGH", label: "High" },
  { value: "VERY_HIGH", label: "Very high" },
] as const;

export const SEX_OPTIONS = [
  { value: "FEMALE", label: "Female" },
  { value: "MALE", label: "Male" },
] as const;

export const SORT_OPTIONS = [
  { value: "newest", label: "Newest" },
  { value: "longest", label: "Longest waiting" },
  { value: "name", label: "Name (A–Z)" },
  { value: "price-asc", label: "Fee: low to high" },
  { value: "price-desc", label: "Fee: high to low" },
] as const;

export type SortValue = (typeof SORT_OPTIONS)[number]["value"];

export const PAGE_SIZE = 12;

export interface PetFilters {
  q: string;
  sizes: string[];
  sex: string | null;
  energies: string[];
  ageMin: number | null;
  ageMax: number | null;
  kids: boolean;
  dogs: boolean;
  cats: boolean;
  houseTrained: boolean;
  specialNeeds: boolean;
  zip: string;
  sort: SortValue;
  page: number;
}

type RawSearchParams = Record<string, string | string[] | undefined>;

function first(value: string | string[] | undefined): string | undefined {
  if (Array.isArray(value)) return value[0];
  return value;
}

function multi(value: string | string[] | undefined): string[] {
  if (!value) return [];
  if (Array.isArray(value)) {
    return value.flatMap((v) => v.split(",")).filter(Boolean);
  }
  return value.split(",").filter(Boolean);
}

function intOrNull(value: string | undefined): number | null {
  if (!value) return null;
  const n = Number(value);
  return Number.isFinite(n) ? n : null;
}

export function parseFilters(params: RawSearchParams): PetFilters {
  const sortRaw = first(params.sort) as SortValue | undefined;
  const sort: SortValue =
    SORT_OPTIONS.find((o) => o.value === sortRaw)?.value ?? "newest";

  return {
    q: first(params.q)?.trim() ?? "",
    sizes: multi(params.size),
    sex: first(params.sex) ?? null,
    energies: multi(params.energy),
    ageMin: intOrNull(first(params.ageMin)),
    ageMax: intOrNull(first(params.ageMax)),
    kids: first(params.kids) === "YES",
    dogs: first(params.dogs) === "YES",
    cats: first(params.cats) === "YES",
    houseTrained: first(params.houseTrained) === "true",
    specialNeeds: first(params.specialNeeds) === "true",
    zip: first(params.zip)?.trim() ?? "",
    sort,
    page: Math.max(1, intOrNull(first(params.page)) ?? 1),
  };
}

export function buildWhere(filters: PetFilters): Prisma.PetWhereInput {
  const where: Prisma.PetWhereInput = {
    status: "AVAILABLE",
  };

  if (filters.q) {
    where.OR = [
      { name: { contains: filters.q, mode: "insensitive" } },
      { breedPrimary: { contains: filters.q, mode: "insensitive" } },
      { breedSecondary: { contains: filters.q, mode: "insensitive" } },
      { color: { contains: filters.q, mode: "insensitive" } },
    ];
  }

  if (filters.sizes.length) {
    where.size = { in: filters.sizes as never };
  }
  if (filters.sex) {
    where.sex = filters.sex as never;
  }
  if (filters.energies.length) {
    where.energyLevel = { in: filters.energies as never };
  }
  if (filters.ageMin !== null || filters.ageMax !== null) {
    where.ageMonths = {
      ...(filters.ageMin !== null ? { gte: filters.ageMin } : {}),
      ...(filters.ageMax !== null ? { lte: filters.ageMax } : {}),
    };
  }
  if (filters.kids) where.goodWithKids = "YES";
  if (filters.dogs) where.goodWithDogs = "YES";
  if (filters.cats) where.goodWithCats = "YES";
  if (filters.houseTrained) where.isHouseTrained = true;
  if (filters.specialNeeds) where.hasSpecialNeeds = true;
  if (filters.zip) where.shelterZip = filters.zip;

  return where;
}

export function buildOrderBy(
  sort: SortValue,
): Prisma.PetOrderByWithRelationInput {
  switch (sort) {
    case "longest":
      return { intakeDate: "asc" };
    case "name":
      return { name: "asc" };
    case "price-asc":
      return { adoptionFeeCents: "asc" };
    case "price-desc":
      return { adoptionFeeCents: "desc" };
    case "newest":
    default:
      return { createdAt: "desc" };
  }
}

export function activeFilterCount(filters: PetFilters): number {
  let n = 0;
  if (filters.q) n++;
  if (filters.sizes.length) n += filters.sizes.length;
  if (filters.sex) n++;
  if (filters.energies.length) n += filters.energies.length;
  if (filters.ageMin !== null) n++;
  if (filters.ageMax !== null) n++;
  if (filters.kids) n++;
  if (filters.dogs) n++;
  if (filters.cats) n++;
  if (filters.houseTrained) n++;
  if (filters.specialNeeds) n++;
  if (filters.zip) n++;
  return n;
}
