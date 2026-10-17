"use client";

import * as React from "react";
import Image from "next/image";
import { ChevronLeft, ChevronRight, Expand, Play } from "lucide-react";
import { Dialog } from "@/components/ui/dialog";
import { cn } from "@/lib/utils";

export interface GalleryItem {
  url: string;
  altText: string | null;
  type: "PHOTO" | "VIDEO";
}

/**
 * The puppy gallery.
 *
 * Two things were wrong before. The video was filtered out of `media` by the
 * page and never reached this component at all — so every puppy had a clip
 * sitting in the database that only ever surfaced as a hover preview on a
 * card, never on their own page. And the thumbnail rail was a six-column grid,
 * which squeezed each frame to about forty pixels and broke the moment a
 * seventh item existed.
 *
 * The rail is now a scrolling strip of fixed-size frames, so the count can
 * change without the layout collapsing, and the video is a first-class item
 * with its own play affordance.
 */
export function PetGallery({
  media,
  petName,
}: {
  media: GalleryItem[];
  petName: string;
}) {
  const [active, setActive] = React.useState(0);
  const [open, setOpen] = React.useState(false);
  const stageVideoRef = React.useRef<HTMLVideoElement>(null);

  if (media.length === 0) {
    return (
      <div className="grid aspect-square w-full place-items-center bg-cream-200 text-ink-muted">
        No photo yet
      </div>
    );
  }

  const current = media[Math.min(active, media.length - 1)];
  const go = (i: number) => setActive((i + media.length) % media.length);

  return (
    <div className="flex flex-col gap-3">
      <div className="relative aspect-square w-full overflow-hidden bg-cream-200">
        {current.type === "VIDEO" ? (
          <video
            ref={stageVideoRef}
            key={current.url}
            src={current.url}
            controls
            autoPlay
            muted
            loop
            playsInline
            aria-label={current.altText ?? `Video of ${petName}`}
            className="h-full w-full object-cover"
          />
        ) : (
          <Image
            src={current.url}
            alt={current.altText ?? petName}
            fill
            priority
            sizes="(max-width: 1024px) 100vw, 640px"
            className="object-cover"
          />
        )}

        {/* Position, in the system's mono micro-label. */}
        <span className="pointer-events-none absolute left-4 top-4 rounded-full bg-ink/70 px-2.5 py-1 font-mono text-[10px] uppercase tracking-[0.18em] text-cream-50 backdrop-blur">
          {String(active + 1).padStart(2, "0")} / {String(media.length).padStart(2, "0")}
        </span>

        {current.type === "PHOTO" ? (
          <button
            type="button"
            onClick={() => setOpen(true)}
            aria-label="Expand photo"
            className="absolute right-4 top-4 grid h-9 w-9 place-items-center rounded-full bg-cream-50/90 text-ink backdrop-blur transition hover:bg-cream-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ink/40"
          >
            <Expand className="h-4 w-4" />
          </button>
        ) : null}

        {media.length > 1 ? (
          <>
            <button
              type="button"
              onClick={() => go(active - 1)}
              aria-label="Previous"
              className="absolute left-3 top-1/2 grid h-10 w-10 -translate-y-1/2 place-items-center rounded-full bg-cream-50/90 text-ink backdrop-blur transition hover:bg-cream-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ink/40"
            >
              <ChevronLeft className="h-5 w-5" />
            </button>
            <button
              type="button"
              onClick={() => go(active + 1)}
              aria-label="Next"
              className="absolute right-3 top-1/2 grid h-10 w-10 -translate-y-1/2 place-items-center rounded-full bg-cream-50/90 text-ink backdrop-blur transition hover:bg-cream-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ink/40"
            >
              <ChevronRight className="h-5 w-5" />
            </button>
          </>
        ) : null}
      </div>

      {/*
        A scrolling strip rather than a fixed grid: frames stay a readable size
        whatever the count, and scroll-snap keeps them aligned. `scrollbar`
        hidden because the overflow is obvious from the cut-off frame.
      */}
      {media.length > 1 ? (
        <ul className="flex snap-x snap-mandatory gap-2 overflow-x-auto pb-1 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
          {media.map((item, i) => (
            <li key={item.url} className="snap-start">
              <button
                type="button"
                onClick={() => setActive(i)}
                aria-label={
                  item.type === "VIDEO"
                    ? `Play video of ${petName}`
                    : `View photo ${i + 1}`
                }
                aria-current={i === active}
                className={cn(
                  "relative block h-[68px] w-[68px] overflow-hidden transition",
                  "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-ink/40",
                  /* Square-cut like the main photo, so the current one is
                     marked with a bar along its foot rather than an
                     offset ring (which the scrolling strip clipped). */
                  "after:absolute after:inset-x-0 after:bottom-0 after:z-10 after:h-[3px] after:bg-ink after:transition-opacity",
                  i === active
                    ? "after:opacity-100"
                    : "opacity-60 after:opacity-0 hover:opacity-100",
                )}
              >
                {item.type === "VIDEO" ? (
                  <>
                    {/* `preload="metadata"` paints the first frame, so the
                        thumbnail is the clip itself rather than a stand-in. */}
                    <video
                      src={item.url}
                      preload="metadata"
                      muted
                      playsInline
                      aria-hidden
                      className="h-full w-full object-cover"
                    />
                    <span className="absolute inset-0 grid place-items-center bg-ink/35">
                      <Play className="h-4 w-4 fill-cream-50 text-cream-50" />
                    </span>
                  </>
                ) : (
                  <Image
                    src={item.url}
                    alt=""
                    fill
                    sizes="68px"
                    className="object-cover"
                  />
                )}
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
          <div className="relative aspect-[3/4] w-full bg-ink/5 sm:aspect-[4/3]">
            {current.type === "PHOTO" ? (
              <Image
                src={current.url}
                alt={current.altText ?? petName}
                fill
                sizes="95vw"
                className="object-contain"
              />
            ) : null}
          </div>
          {media.length > 1 ? (
            <>
              <button
                type="button"
                onClick={() => go(active - 1)}
                aria-label="Previous"
                className="absolute left-2 top-1/2 grid h-10 w-10 -translate-y-1/2 place-items-center rounded-full bg-cream-50/90 text-ink backdrop-blur sm:left-4 sm:h-11 sm:w-11"
              >
                <ChevronLeft className="h-5 w-5" />
              </button>
              <button
                type="button"
                onClick={() => go(active + 1)}
                aria-label="Next"
                className="absolute right-2 top-1/2 grid h-10 w-10 -translate-y-1/2 place-items-center rounded-full bg-cream-50/90 text-ink backdrop-blur sm:right-4 sm:h-11 sm:w-11"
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
