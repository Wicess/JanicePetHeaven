import Link from "next/link";
import { notFound } from "next/navigation";
import { ChevronLeft } from "lucide-react";
import { db } from "@/lib/db";
import { PhotoManager } from "@/components/admin/photo-manager";

export const metadata = { title: "Photos" };
export const dynamic = "force-dynamic";

interface PageProps {
  params: Promise<{ id: string }>;
}

export default async function PetPhotosPage({ params }: PageProps) {
  const { id } = await params;
  const pet = await db.pet.findUnique({
    where: { id },
    include: {
      media: { orderBy: [{ isPrimary: "desc" }, { sortOrder: "asc" }] },
    },
  });
  if (!pet) notFound();

  const photos = pet.media.map((m) => ({
    id: m.id,
    url: m.url,
    altText: m.altText,
    isPrimary: m.isPrimary,
    type: m.type,
  }));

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
          {pet.name} · Media
        </span>
        <h1 className="mt-2 font-display text-4xl tracking-tight md:text-5xl">
          Photos & hover video
        </h1>
      </header>

      <div className="mt-10">
        <PhotoManager petId={pet.id} initialPhotos={photos} />
      </div>
    </div>
  );
}
