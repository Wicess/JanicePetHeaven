"use client";

import * as React from "react";
import { cn } from "@/lib/utils";

interface HoverVideoProps {
  src: string;
  className?: string;
}

/**
 * Plays a looping preview while the pointer is anywhere over the card.
 *
 * The hover target is the nearest `[data-hover-root]` ancestor — the whole
 * card — not this overlay. Listening on the overlay meant that moving onto the
 * save button or a status badge (both `z-20`, so siblings stacked above it)
 * fired mouseleave and reset the video to frame zero, and that the card's text
 * area did not count as hovering at all.
 *
 * `pointerenter`/`pointerleave` are used rather than `mouseenter` because they
 * do not fire for touch, where a tap means "open the card", not "preview it".
 */
export function HoverVideo({ src, className }: HoverVideoProps) {
  const videoRef = React.useRef<HTMLVideoElement>(null);
  const [active, setActive] = React.useState(false);

  React.useEffect(() => {
    const video = videoRef.current;
    if (!video) return;

    const root =
      video.closest<HTMLElement>("[data-hover-root]") ?? video.parentElement;
    if (!root) return;

    let cancelled = false;

    const start = () => {
      cancelled = false;
      // Seeking before metadata exists throws in Safari, so only rewind once
      // the browser knows how long the clip is.
      if (video.readyState >= 1) video.currentTime = 0;
      // Autoplay can still be refused (low power mode, data saver). Falling
      // back to the still photo is the right outcome, so swallow it.
      void video.play().catch(() => undefined);
    };

    const stop = () => {
      cancelled = true;
      setActive(false);
      video.pause();
      if (video.readyState >= 1) video.currentTime = 0;
    };

    // Only reveal the video once frames are actually rendering. Fading it in
    // on pointerenter showed a black rectangle over the photo for however long
    // the clip took to buffer, which reads as "the preview is broken".
    const reveal = () => {
      if (!cancelled) setActive(true);
    };
    const conceal = () => setActive(false);

    // Belt and braces: `loop` handles repetition on its own, but a stalled
    // buffer or a source the browser refuses to loop would otherwise leave the
    // preview frozen on its last frame for as long as the pointer stays put.
    const replay = () => {
      if (cancelled) return;
      video.currentTime = 0;
      void video.play().catch(() => undefined);
    };

    root.addEventListener("pointerenter", start);
    root.addEventListener("pointerleave", stop);
    video.addEventListener("playing", reveal);
    video.addEventListener("ended", replay);
    video.addEventListener("stalled", conceal);
    video.addEventListener("error", conceal);

    return () => {
      root.removeEventListener("pointerenter", start);
      root.removeEventListener("pointerleave", stop);
      video.removeEventListener("playing", reveal);
      video.removeEventListener("ended", replay);
      video.removeEventListener("stalled", conceal);
      video.removeEventListener("error", conceal);
    };
  }, []);

  return (
    <video
      ref={videoRef}
      src={src}
      muted
      loop
      playsInline
      preload="metadata"
      aria-hidden
      tabIndex={-1}
      className={cn(
        "pointer-events-none absolute inset-0 z-10 h-full w-full object-cover",
        "transition-opacity duration-300",
        active ? "opacity-100" : "opacity-0",
        className,
      )}
    />
  );
}
