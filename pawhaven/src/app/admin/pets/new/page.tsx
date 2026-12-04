import Link from "next/link";
import { BREED_PROGRAMS } from "@/lib/breed-programs";
import { refreshBreedPrograms } from "@/lib/breed-programs-store";
import { ChevronLeft } from "lucide-react";
import { PetForm } from "@/components/admin/pet-form";

export const metadata = { title: "Add a puppy" };

export default async function NewPetPage() {
  // Breeds added in /admin/breeds must appear in the suggestions at once.
  await refreshBreedPrograms();
  return (
    <div className="container py-10 md:py-14">
      <Link
        href="/admin/pets"
        className="inline-flex items-center gap-1 text-sm text-ink-muted transition hover:text-ink"
      >
        <ChevronLeft className="h-4 w-4" />
        Back to puppies
      </Link>
      <header className="mt-6">
        <span className="text-xs uppercase tracking-[0.18em] text-ink-muted">
          Admin
        </span>
        <h1 className="mt-2 font-display text-4xl tracking-tight md:text-5xl">
          Add a puppy
        </h1>
        <p className="mt-2 text-sm text-ink-muted">
          Create the record now — you can add photos and medical history right
          after.
        </p>
      </header>

      <div className="mt-10">
        <PetForm breedOptions={BREED_PROGRAMS.map((b) => b.breed)} />
      </div>
    </div>
  );
}
