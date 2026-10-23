import Link from "next/link";
import Image from "next/image";
import type { Prisma } from "@prisma/client";
import { ArrowRight, Filter, Plus } from "lucide-react";
import { db } from "@/lib/db";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { formatPetAge } from "@/lib/utils";

export const metadata = { title: "Puppies" };

const STATUS_FILTERS = [
  { value: "all", label: "All" },
  { value: "AVAILABLE", label: "Available" },
  { value: "PENDING", label: "Pending" },
  { value: "INTAKE", label: "Intake" },
  { value: "MEDICAL_HOLD", label: "Medical hold" },
  { value: "FOSTERED", label: "In foster" },
  { value: "ADOPTED", label: "Adopted" },
  { value: "ARCHIVED", label: "Archived" },
] as const;

const STATUS_BADGE: Record<
  string,
  { label: string; variant: "sage" | "warning" | "muted" | "terracotta" }
> = {
  AVAILABLE: { label: "Available", variant: "sage" },
  PENDING: { label: "Pending", variant: "warning" },
  INTAKE: { label: "Intake", variant: "muted" },
  MEDICAL_HOLD: { label: "Medical hold", variant: "warning" },
  FOSTERED: { label: "In foster", variant: "muted" },
  ADOPTED: { label: "Adopted", variant: "muted" },
  RETURNED: { label: "Returned", variant: "warning" },
  ARCHIVED: { label: "Archived", variant: "muted" },
};

interface PageProps {
  searchParams: Promise<{
    status?: string;
    q?: string;
    sort?: string;
  }>;
}

export default async function AdminPetsPage({ searchParams }: PageProps) {
  const sp = await searchParams;
  const statusParam = (sp.status ?? "all").toString();
  const q = (sp.q ?? "").toString().trim();
  const sort = (sp.sort ?? "newest").toString();

  const where: Prisma.PetWhereInput = {};
  if (statusParam !== "all") {
    where.status = statusParam as never;
  }
  if (q) {
    where.OR = [
      { name: { contains: q, mode: "insensitive" } },
      { breedPrimary: { contains: q, mode: "insensitive" } },
      { microchipId: { contains: q, mode: "insensitive" } },
    ];
  }

  const orderBy: Prisma.PetOrderByWithRelationInput =
    sort === "longest"
      ? { intakeDate: "asc" }
      : sort === "name"
        ? { name: "asc" }
        : { createdAt: "desc" };

  const [pets, total] = await Promise.all([
    db.pet.findMany({
      where,
      orderBy,
      include: {
        media: { where: { isPrimary: true }, take: 1 },
        _count: { select: { applications: true } },
      },
      take: 60,
    }),
    db.pet.count({ where }),
  ]);

  return (
    <div className="container py-10 md:py-14">
      <header className="flex flex-wrap items-end justify-between gap-6">
        <div>
          <span className="text-xs uppercase tracking-[0.18em] text-ink-muted">
            Admin · Puppies
          </span>
          <h1 className="mt-2 font-display text-4xl tracking-tight md:text-5xl">
            Puppies
          </h1>
          <p className="mt-2 text-sm text-ink-muted">
            {total} record{total === 1 ? "" : "s"}
          </p>
        </div>
        <Link href="/admin/pets/new">
          <Button>
            <Plus className="h-4 w-4" /> Add a puppy
          </Button>
        </Link>
      </header>

      <form
        action="/admin/pets"
        className="mt-8 flex flex-col gap-3 rounded-3xl border border-ink/10 bg-cream-50 p-4 md:flex-row md:items-center"
      >
        <div className="flex flex-wrap items-center gap-2 md:flex-1">
          <Filter className="h-4 w-4 text-ink-muted" aria-hidden />
          {STATUS_FILTERS.map((f) => {
            const active = statusParam === f.value;
            return (
              <Link
                key={f.value}
                href={`/admin/pets?status=${f.value}${q ? `&q=${encodeURIComponent(q)}` : ""}${sort && sort !== "newest" ? `&sort=${sort}` : ""}`}
                className={`inline-flex items-center rounded-full border px-3 py-1 text-xs font-medium transition ${
                  active
                    ? "border-ink bg-ink text-cream-50"
                    : "border-ink/10 bg-cream-50 text-ink hover:border-ink/30"
                }`}
              >
                {f.label}
              </Link>
            );
          })}
        </div>

        <div className="flex gap-2 md:flex-shrink-0">
          <Input
            name="q"
            defaultValue={q}
            placeholder="Search name, breed, microchip…"
            className="md:w-72"
          />
          {statusParam !== "all" ? (
            <input type="hidden" name="status" value={statusParam} />
          ) : null}
          <Button type="submit" variant="outline">
            Search
          </Button>
        </div>
      </form>

      <ul className="mt-8 grid gap-3">
        {pets.length === 0 ? (
          <li className="rounded-3xl border border-dashed border-ink/15 bg-cream-50 p-10 text-center text-sm text-ink-muted">
            No pets match these filters.
          </li>
        ) : null}

        {pets.map((pet) => {
          const badge =
            STATUS_BADGE[pet.status] ?? STATUS_BADGE.AVAILABLE;
          const photo = pet.media[0];
          return (
            <li key={pet.id}>
              <Link
                href={`/admin/pets/${pet.id}/edit`}
                className="group flex items-center gap-4 rounded-3xl border border-ink/10 bg-cream-50 p-3 transition hover:-translate-y-0.5 hover:border-ink/25"
              >
                <div className="relative h-20 w-20 flex-shrink-0 overflow-hidden rounded-2xl bg-cream-200">
                  {photo ? (
                    <Image
                      src={photo.url}
                      alt={photo.altText ?? pet.name}
                      fill
                      sizes="80px"
                      className="object-cover"
                    />
                  ) : null}
                </div>
                <div className="min-w-0 flex-1">
                  <div className="flex items-center gap-3">
                    <h2 className="font-display text-xl tracking-tight">
                      {pet.name}
                    </h2>
                    <Badge variant={badge.variant}>{badge.label}</Badge>
                  </div>
                  <p className="mt-1 text-sm text-ink-muted">
                    {[pet.breedPrimary, pet.breedSecondary]
                      .filter(Boolean)
                      .join(" · ") || "Mixed breed"}{" "}
                    · {formatPetAge(pet.ageMonths)}
                  </p>
                  <p className="mt-1 text-xs text-ink-muted">
                    Intake{" "}
                    {new Intl.DateTimeFormat("en-US", {
                      month: "short",
                      day: "numeric",
                      year: "numeric",
                    }).format(pet.intakeDate)}
                    {pet._count.applications > 0
                      ? ` · ${pet._count.applications} ${pet._count.applications === 1 ? "application" : "applications"}`
                      : ""}
                  </p>
                </div>
                <ArrowRight className="h-4 w-4 text-ink-muted transition group-hover:translate-x-0.5 group-hover:text-ink" />
              </Link>
            </li>
          );
        })}
      </ul>
    </div>
  );
}
