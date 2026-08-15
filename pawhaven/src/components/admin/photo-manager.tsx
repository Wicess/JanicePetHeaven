"use client";

import * as React from "react";
import Image from "next/image";
import { Star, Trash2, Plus, Film, ImageIcon } from "lucide-react";
import { addPhoto, deletePhoto, setPrimaryPhoto } from "@/app/admin/pets/actions";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { cn } from "@/lib/utils";

type MediaType = "PHOTO" | "VIDEO";

interface Media {
  id: string;
  url: string;
  altText: string | null;
  isPrimary: boolean;
  type: MediaType;
}

export function PhotoManager({
  petId,
  initialPhotos,
}: {
  petId: string;
  initialPhotos: Media[];
}) {
  const [media, setMedia] = React.useState(initialPhotos);
  const [type, setType] = React.useState<MediaType>("PHOTO");
  const [url, setUrl] = React.useState("");
  const [alt, setAlt] = React.useState("");
  const [error, setError] = React.useState<string | null>(null);
  const [pending, startTransition] = React.useTransition();

  const photos = media.filter((m) => m.type === "PHOTO");
  const video = media.find((m) => m.type === "VIDEO");

  const onAdd = (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    startTransition(async () => {
      const result = await addPhoto(petId, url, alt || undefined, type);
      if (!result.ok) {
        setError(result.error ?? "Could not add media");
        return;
      }
      const added: Media = {
        id: `tmp-${Date.now()}`,
        url,
        altText: alt || null,
        // A video never takes the primary flag; the first photo does.
        isPrimary: type === "PHOTO" && photos.length === 0,
        type,
      };
      setMedia((m) =>
        // Only one video per pet — adding a second replaces the first.
        type === "VIDEO"
          ? [...m.filter((x) => x.type !== "VIDEO"), added]
          : [...m, added],
      );
      setUrl("");
      setAlt("");
    });
  };

  const onDelete = (id: string, kind: MediaType) => {
    if (!confirm(`Delete this ${kind === "VIDEO" ? "video" : "photo"}?`)) return;
    startTransition(async () => {
      const result = await deletePhoto(id);
      if (!result.ok) {
        setError(result.error ?? "Could not delete");
        return;
      }
      setMedia((m) => m.filter((x) => x.id !== id));
    });
  };

  const onSetPrimary = (id: string) => {
    startTransition(async () => {
      const result = await setPrimaryPhoto(id);
      if (!result.ok) {
        setError(result.error ?? "Could not update");
        return;
      }
      setMedia((m) =>
        m.map((x) => ({
          ...x,
          isPrimary: x.type === "PHOTO" && x.id === id,
        })),
      );
    });
  };

  const isVideo = type === "VIDEO";

  return (
    <div className="flex flex-col gap-8">
      <form
        onSubmit={onAdd}
        className="rounded-3xl border border-ink/10 bg-cream-50 p-6"
      >
        <h2 className="font-display text-xl tracking-tight">Add media</h2>
        <p className="mt-1 text-sm text-ink-muted">
          Paste a URL — your own host, a CDN, Unsplash. Direct uploads via
          Vercel Blob or UploadThing land in a later step.
        </p>

        <div className="mt-5 inline-flex rounded-full border border-ink/15 p-1">
          {(["PHOTO", "VIDEO"] as const).map((option) => (
            <button
              key={option}
              type="button"
              onClick={() => {
                setType(option);
                setError(null);
              }}
              className={cn(
                "inline-flex items-center gap-1.5 rounded-full px-4 py-1.5 text-sm font-medium transition",
                type === option
                  ? "bg-ink text-cream-50"
                  : "text-ink-muted hover:text-ink",
              )}
            >
              {option === "PHOTO" ? (
                <ImageIcon className="h-3.5 w-3.5" />
              ) : (
                <Film className="h-3.5 w-3.5" />
              )}
              {option === "PHOTO" ? "Photo" : "Hover video"}
            </button>
          ))}
        </div>

        {isVideo ? (
          <p className="mt-4 rounded-2xl bg-teal-soft px-4 py-3 text-sm leading-relaxed text-teal-dark">
            This clip plays on loop when someone hovers the card. It must be a
            direct <code>.mp4</code>, <code>.webm</code> or <code>.mov</code>{" "}
            link — not a YouTube or Vimeo page. Keep it under about 5&nbsp;MB and
            720p, or it will not have buffered before the pointer moves away.
            One video per puppy; adding another replaces this one.
          </p>
        ) : null}

        <div className="mt-5 grid gap-4 md:grid-cols-[2fr_1fr_auto] md:items-end">
          <div className="grid gap-2">
            <Label htmlFor="url" required>
              {isVideo ? "Video URL" : "Image URL"}
            </Label>
            <Input
              id="url"
              value={url}
              onChange={(e) => setUrl(e.target.value)}
              placeholder={
                isVideo
                  ? "https://cdn.example.com/nova-preview.mp4"
                  : "https://images.unsplash.com/…"
              }
              required
            />
          </div>
          <div className="grid gap-2">
            <Label htmlFor="alt">Alt text</Label>
            <Input
              id="alt"
              value={alt}
              onChange={(e) => setAlt(e.target.value)}
              placeholder={
                isVideo ? "Nova playing in the garden" : "Describe the photo"
              }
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

      <section>
        <h3 className="text-xs uppercase tracking-[0.18em] text-ink-muted">
          Hover video
        </h3>
        {video ? (
          <div className="mt-4 flex flex-wrap items-center gap-5 rounded-3xl border border-ink/10 bg-cream-50 p-4">
            <video
              src={video.url}
              muted
              loop
              playsInline
              controls
              preload="metadata"
              className="h-40 w-40 rounded-2xl bg-cream-200 object-cover"
            />
            <div className="min-w-0 flex-1">
              <p className="truncate text-sm font-medium">{video.url}</p>
              <p className="mt-1 text-xs text-ink-muted">
                {video.altText ?? "No alt text"}
              </p>
              <button
                type="button"
                onClick={() => onDelete(video.id, "VIDEO")}
                disabled={pending}
                className="mt-3 inline-flex items-center gap-1 text-xs font-medium text-ink-muted transition hover:text-red-600"
              >
                <Trash2 className="h-3.5 w-3.5" /> Remove video
              </button>
            </div>
          </div>
        ) : (
          <p className="mt-4 rounded-3xl border border-dashed border-ink/15 bg-cream-50 p-6 text-center text-sm text-ink-muted">
            No hover video yet. Cards will show the primary photo only.
          </p>
        )}
      </section>

      <section>
        <h3 className="text-xs uppercase tracking-[0.18em] text-ink-muted">
          Photos ({photos.length})
        </h3>
        {photos.length === 0 ? (
          <p className="mt-4 rounded-3xl border border-dashed border-ink/15 bg-cream-50 p-10 text-center text-sm text-ink-muted">
            No photos yet.
          </p>
        ) : (
          <ul className="mt-4 grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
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
                    onClick={() => onDelete(photo.id, "PHOTO")}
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
      </section>
    </div>
  );
}
