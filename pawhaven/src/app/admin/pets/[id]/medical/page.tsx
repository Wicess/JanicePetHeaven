import Link from "next/link";
import { notFound } from "next/navigation";
import { ChevronLeft } from "lucide-react";
import { db } from "@/lib/db";
import { MedicalManager } from "@/components/admin/medical-manager";

export const metadata = { title: "Medical" };
export const dynamic = "force-dynamic";

interface PageProps {
  params: Promise<{ id: string }>;
}

export default async function PetMedicalPage({ params }: PageProps) {
  const { id } = await params;
  const pet = await db.pet.findUnique({
    where: { id },
    include: {
      medical: { orderBy: { recordedAt: "desc" } },
      vaccinations: { orderBy: { administeredAt: "desc" } },
    },
  });
  if (!pet) notFound();

  return (
    <div className="container py-10 md:py-14">
      <Link
        href={`/admin/pets/${pet.id}/edit`}
        className="inline-flex items-center gap-1 text-sm text-ink-muted transition hover:text-ink"
      >
        <ChevronLeft className="h-4 w-4" />
        Back to {pet.name}
      </Link>
      <header className="mt-6">
        <span className="text-xs uppercase tracking-[0.18em] text-ink-muted">
          {pet.name} · Medical
        </span>
        <h1 className="mt-2 font-display text-4xl tracking-tight md:text-5xl">
          Medical & vaccinations
        </h1>
      </header>

      <div className="mt-10">
        <MedicalManager
          petId={pet.id}
          initialMedical={pet.medical.map((m) => ({
            id: m.id,
            type: m.type,
            title: m.title,
            notes: m.notes,
            vetName: m.vetName,
            recordedAt: m.recordedAt,
          }))}
          initialVaccinations={pet.vaccinations.map((v) => ({
            id: v.id,
            vaccine: v.vaccine,
            administeredAt: v.administeredAt,
            dueAt: v.dueAt,
            lotNumber: v.lotNumber,
          }))}
        />
      </div>
    </div>
  );
}
