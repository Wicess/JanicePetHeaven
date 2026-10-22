import Link from "next/link";
import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { ArrowLeft, ExternalLink } from "lucide-react";
import { db } from "@/lib/db";
import { requireAdmin, can } from "@/lib/admin";
import { BreedForm, type BreedFormValues } from "@/components/admin/breed-form";
import { rowToProgram } from "@/lib/breed-programs-store";

export const metadata: Metadata = { title: "Edit breed" };
export const dynamic = "force-dynamic";

const dollars = (cents: number) => String(Math.round(cents / 100));

export default async function EditBreedPage({ params }: { params: Promise<{ id: string }> }) {
  const admin = await requireAdmin();
  const { id } = await params;
  const row = await db.breedProgram.findUnique({ where: { id } });
  if (!row) notFound();
  const p = rowToProgram(row);
  const puppyCount = await db.pet.count({ where: { breedPrimary: row.breed } });

  const values: BreedFormValues = {
    breed: p.breed,
    slug: p.slug,
    label: p.label === p.breed ? "" : p.label,
    tagline: p.tagline,
    size: p.size,
    energyLevel: p.energyLevel,
    goodWithKids: p.goodWithKids,
    goodWithDogs: p.goodWithDogs,
    goodWithCats: p.goodWithCats,
    priceMin: dollars(p.priceRangeCents[0]),
    priceMax: dollars(p.priceRangeCents[1]),
    parentHealthTests: p.parentHealthTests.join("\n"),
    realityCheck: p.realityCheck,
    origin: p.profile?.origin ?? "",
    height: p.profile?.height ?? "",
    weight: p.profile?.weight ?? "",
    lifespan: p.profile?.lifespan ?? "",
    coat: p.profile?.coat ?? "",
    temperament: p.profile?.temperament.join(", ") ?? "",
    published: row.published,
    sortOrder: row.sortOrder,
  };

  return (
    <div className="container max-w-4xl py-10 md:py-14">
      <Link href="/admin/breeds" className="inline-flex items-center gap-1.5 text-sm text-ink-muted hover:text-ink">
        <ArrowLeft className="h-4 w-4" /> All breeds
      </Link>
      <div className="mt-4 flex flex-wrap items-end justify-between gap-4">
        <h1 className="font-display text-4xl tracking-tight md:text-5xl">{row.breed}</h1>
        <Link href={`/breeds/${row.slug}`} target="_blank" className="inline-flex items-center gap-1.5 text-sm text-ink-muted hover:text-ink">
          View on the site <ExternalLink className="h-3.5 w-3.5" />
        </Link>
      </div>
      <div className="mt-8">
        {can(admin.role, "taxonomy:write") ? (
          <BreedForm id={row.id} values={values} puppyCount={puppyCount} />
        ) : (
          <p className="rounded-2xl border border-ink/10 bg-cream-50 p-5 text-sm text-ink-muted">Only an admin can edit breeds.</p>
        )}
      </div>
    </div>
  );
}
