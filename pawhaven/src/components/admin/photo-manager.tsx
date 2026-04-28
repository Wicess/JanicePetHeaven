"use client";

import * as React from "react";
import Image from "next/image";
import { Star, Trash2, Plus } from "lucide-react";
import { addPhoto, deletePhoto, setPrimaryPhoto } from "@/app/admin/pets/actions";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";

interface Photo {
  id: string;
  url: string;
  altText: string | null;
  isPrimary: boolean;
}

export function PhotoManager({
  petId,
  initialPhotos,
}: {
  petId: string;
  initialPhotos: Photo[];
}) {
  const [photos, setPhotos] = React.useState(initialPhotos);
  const [url, setUrl] = React.useState("");
  const [alt, setAlt] = React.useState("");
  const [error, setError] = React.useState<string | null>(null);
  const [pending, startTransition] = React.useTransition();

  const onAdd = (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    startTransition(async () => {
      const result = await addPhoto(petId, url, alt || undefined);
      if (!result.ok) {
        setError(result.error ?? "Could not add photo");
        return;
      }
      setUrl("");
      setAlt("");
      // Optimistic refresh — server revalidates the page; we'll trust the next render.
      // For nicer UX, append locally:
      setPhotos((p) => [
        ...p,
        {
          id: `tmp-${Date.now()}`,
          url,
          altText: alt || null,
          isPrimary: p.length === 0,
        },
      ]);
    });
  };

  const onDelete = (id: string) => {
    if (!confirm("Delete this photo?")) return;
    startTransition(async () => {
      const result = await deletePhoto(id);
      if (!result.ok) {
        setError(result.error ?? "Could not delete");
        return;
      }
      setPhotos((p) => p.filter((x) => x.id !== id));
    });
  };

  const onSetPrimary = (id: string) => {
    startTransition(async () => {
      const result = await setPrimaryPhoto(id);
      if (!result.ok) {
        setError(result.error ?? "Could not update");
        return;
      }
      setPhotos((p) => p.map((x) => ({ ...x, isPrimary: x.id === id })));
    });
  };

  return (
    <div className="flex flex-col gap-8">
      <form
        onSubmit={onAdd}
        className="rounded-3xl border border-ink/10 bg-cream-50 p-6"
      >
        <h2 className="font-display text-xl tracking-tight">Add a photo</h2>
        <p className="mt-1 text-sm text-ink-muted">
          Paste an image URL — Unsplash, your own host, etc. Direct uploads via
          Vercel Blob or UploadThing land in a later step.
        </p>
        <div className="mt-5 grid gap-4 md:grid-cols-[2fr_1fr_auto] md:items-end">
          <div className="grid gap-2">
            <Label htmlFor="url" required>
              Image URL
            </Label>
            <Input
              id="url"
              value={url}
              onChange={(e) => setUrl(e.target.value)}
              placeholder="https://images.unsplash.com/…"
              required
            />
          </div>
          <div className="grid gap-2">
            <Label htmlFor="alt">Alt text</Label>
            <Input
              id="alt"
              value={alt}
              onChange={(e) => setAlt(e.target.value)}
              placeholder="Describe the photo"
            />
          </div>
          <Button type="submit" loading={pending}>
            <Plus className="h-4 w-4" /> Add
          </Button>
        </div>
        {error ? (
          <p className="mt-3 text-sm text-red-600" role="alert">
            {error}
          </p>
        ) : null}
      </form>

      {photos.length === 0 ? (
        <p className="rounded-3xl border border-dashed border-ink/15 bg-cream-50 p-10 text-center text-sm text-ink-muted">
          No photos yet.
        </p>
      ) : (
        <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          {photos.map((photo) => (
            <li
              key={photo.id}
              className="overflow-hidden rounded-3xl border border-ink/10 bg-cream-50"
            >
              <div className="relative aspect-square bg-cream-200">
                <Image
                  src={photo.url}
                  alt={photo.altText ?? "Pet photo"}
                  fill
                  sizes="(max-width: 768px) 50vw, 25vw"
                  className="object-cover"
                  unoptimized={photo.id.startsWith("tmp-")}
                />
                {photo.isPrimary ? (
                  <span className="absolute left-3 top-3 inline-flex items-center gap-1 rounded-full bg-cream-50/95 px-2.5 py-1 text-[11px] uppercase tracking-[0.16em] text-ink backdrop-blur">
                    <Star className="h-3 w-3" /> Primary
                  </span>
                ) : null}
              </div>
              <div className="flex items-center justify-between gap-2 p-3">
                {!photo.isPrimary ? (
                  <button
                    type="button"
                    onClick={() => onSetPrimary(photo.id)}
                    disabled={pending}
                    className="inline-flex items-center gap-1 text-xs font-medium text-ink-muted transition hover:text-ink"
                  >
                    <Star className="h-3.5 w-3.5" /> Make primary
                  </button>
                ) : (
                  <span className="text-xs text-ink-muted">Primary photo</span>
                )}
                <button
                  type="button"
                  onClick={() => onDelete(photo.id)}
                  disabled={pending}
                  aria-label="Delete photo"
                  className="text-ink-muted transition hover:text-red-600"
                >
                  <Trash2 className="h-4 w-4" />
                </button>
              </div>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
