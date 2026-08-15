"use client";

import * as React from "react";
import Image from "next/image";
import { ChevronLeft, ChevronRight, Expand } from "lucide-react";
import { Dialog } from "@/components/ui/dialog";
import { cn } from "@/lib/utils";

export interface GalleryPhoto {
  url: string;
  altText: string | null;
}

export function PetGallery({
  photos,
  petName,
}: {
  photos: GalleryPhoto[];
  petName: string;
}) {
  const [active, setActive] = React.useState(0);
  const [open, setOpen] = React.useState(false);

  if (photos.length === 0) {
    return (
      <div className="grid aspect-square w-full max-w-[520px] place-items-center rounded-[2rem] bg-cream-200 text-ink-muted">
        No photo yet
      </div>
    );
  }

  const current = photos[active];
  const next = () => setActive((i) => (i + 1) % photos.length);
  const prev = () => setActive((i) => (i - 1 + photos.length) % photos.length);

  return (
    // Capped rather than fluid: past ~520px the photo starts to outweigh the
    // pricing and health copy beside it, which is the part that actually has
    // to be read.
    <div className="flex w-full max-w-[520px] flex-col gap-3">
      <div className="relative aspect-square overflow-hidden rounded-[2rem] bg-cream-200 shadow-[0_30px_60px_-30px_rgba(17,17,15,0.25)]">
        <Image
          src={current.url}
          alt={current.altText ?? petName}
          fill
          priority
          sizes="(max-width: 1024px) 100vw, 520px"
          className="object-cover"
        />
        <button
          type="button"
          onClick={() => setOpen(true)}
          aria-label="Expand photo"
          className="absolute right-4 top-4 grid h-10 w-10 place-items-center rounded-full bg-cream-50/90 text-ink backdrop-blur transition hover:bg-cream-50"
        >
          <Expand className="h-4 w-4" />
        </button>
        {photos.length > 1 ? (
          <>
            <button
              type="button"
              onClick={prev}
              aria-label="Previous photo"
              className="absolute left-4 top-1/2 grid h-11 w-11 -translate-y-1/2 place-items-center rounded-full bg-cream-50/90 text-ink backdrop-blur transition hover:bg-cream-50"
            >
              <ChevronLeft className="h-5 w-5" />
            </button>
            <button
              type="button"
              onClick={next}
              aria-label="Next photo"
              className="absolute right-4 top-1/2 grid h-11 w-11 -translate-y-1/2 place-items-center rounded-full bg-cream-50/90 text-ink backdrop-blur transition hover:bg-cream-50"
            >
              <ChevronRight className="h-5 w-5" />
            </button>
          </>
        ) : null}
      </div>

      {photos.length > 1 ? (
        // Six columns because the seed deals exactly six photos per puppy; at
        // five the last one wrapped onto a row of its own and added height for
        // a single thumbnail.
        <ul className="grid grid-cols-6 gap-2">
          {photos.map((p, i) => (
            <li key={p.url}>
              <button
                type="button"
                onClick={() => setActive(i)}
                aria-label={`View photo ${i + 1}`}
                aria-current={i === active}
                className={cn(
                  "relative block aspect-square w-full overflow-hidden rounded-xl border-2 transition",
                  i === active
                    ? "border-ink"
                    : "border-transparent opacity-70 hover:opacity-100",
                )}
              >
                <Image
                  src={p.url}
                  alt={p.altText ?? `${petName} photo ${i + 1}`}
                  fill
                  sizes="120px"
                  className="object-cover"
                />
              </button>
            </li>
          ))}
        </ul>
      ) : null}

      <Dialog
        open={open}
        onOpenChange={setOpen}
        className="!w-[min(95vw,72rem)] !max-w-none"
      >
        <div className="relative -m-6 md:-m-8">
          <div className="relative aspect-[4/3] w-full bg-ink/5">
            <Image
              src={current.url}
              alt={current.altText ?? petName}
              fill
              sizes="95vw"
              className="object-contain"
            />
          </div>
          {photos.length > 1 ? (
            <>
              <button
                type="button"
                onClick={prev}
                aria-label="Previous photo"
                className="absolute left-4 top-1/2 grid h-11 w-11 -translate-y-1/2 place-items-center rounded-full bg-cream-50/90 text-ink backdrop-blur"
              >
                <ChevronLeft className="h-5 w-5" />
              </button>
              <button
                type="button"
                onClick={next}
                aria-label="Next photo"
                className="absolute right-4 top-1/2 grid h-11 w-11 -translate-y-1/2 place-items-center rounded-full bg-cream-50/90 text-ink backdrop-blur"
              >
                <ChevronRight className="h-5 w-5" />
              </button>
            </>
          ) : null}
        </div>
      </Dialog>
    </div>
  );
}
