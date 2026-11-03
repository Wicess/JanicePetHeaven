"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { Download, X } from "lucide-react";

export interface ViewerItem {
  /** Where the photo loads from: the attachment route, or a local preview while sending. */
  readonly src: string;
  readonly name: string;
  /** Download link, absent while the photo is still sending. */
  readonly downloadHref?: string;
}

/**
 * A chat photo opened ON the site, above the chat — never in a new tab, which
 * on a phone takes the visitor out of the site. Every way out leads back to
 * the conversation: the close button, a tap around the photo, Escape, and the
 * phone's own back gesture (one history entry is pushed while it is open).
 */
export function AttachmentViewer({ item, onClose }: { item: ViewerItem | null; onClose: () => void }) {
  const closeRef = useRef<HTMLButtonElement>(null);
  const pushed = useRef(false);

  const close = useCallback(() => {
    if (pushed.current) {
      pushed.current = false;
      window.history.back(); // the popstate below then closes it
    } else {
      onClose();
    }
  }, [onClose]);

  useEffect(() => {
    if (!item) return;
    window.history.pushState({ ...(window.history.state ?? {}), chatViewer: true }, "");
    pushed.current = true;
    const onPop = () => {
      pushed.current = false;
      onClose();
    };
    const onKey = (event: KeyboardEvent) => {
      if (event.key !== "Escape") return;
      // Escape closes the photo, not the whole chat behind it.
      event.stopPropagation();
      close();
    };
    window.addEventListener("popstate", onPop);
    window.addEventListener("keydown", onKey, true);
    const previous = document.activeElement as HTMLElement | null;
    closeRef.current?.focus();
    return () => {
      window.removeEventListener("popstate", onPop);
      window.removeEventListener("keydown", onKey, true);
      previous?.focus?.();
    };
  }, [item, onClose, close]);

  if (!item || typeof document === "undefined") return null;

  return createPortal(
    <div
      role="dialog"
      aria-modal="true"
      aria-label={item.name}
      className="chat-fade-in fixed inset-0 z-[80] flex flex-col bg-ink/95"
    >
      <div className="flex shrink-0 items-center gap-2 px-2 pt-[env(safe-area-inset-top)]">
        <button
          ref={closeRef}
          type="button"
          onClick={close}
          aria-label="Close photo and go back to the chat"
          className="grid size-11 place-items-center rounded-full text-cream-50 transition hover:bg-white/10"
        >
          <X className="size-6" aria-hidden />
        </button>
        <p className="min-w-0 flex-1 truncate text-sm text-cream-50/80">{item.name}</p>
        {item.downloadHref ? (
          <a
            href={item.downloadHref}
            download={item.name}
            className="inline-flex min-h-11 items-center gap-2 rounded-full px-4 text-sm font-medium text-cream-50 transition hover:bg-white/10"
          >
            <Download className="size-4" aria-hidden />
            Save
          </a>
        ) : null}
      </div>
      <div
        className="relative flex min-h-0 flex-1 items-center justify-center p-3 pb-[calc(env(safe-area-inset-bottom)+0.75rem)]"
        onClick={close}
      >
        <ViewerImage key={item.src} src={item.src} name={item.name} />
      </div>
    </div>,
    document.body,
  );
}

function ViewerImage({ src, name }: { src: string; name: string }) {
  const [loaded, setLoaded] = useState(false);
  return (
    <>
      {!loaded ? (
        <span
          aria-hidden
          className="absolute size-8 animate-spin rounded-full border-2 border-white/30 border-t-white motion-reduce:animate-none"
        />
      ) : null}
      {/* A private, cookie-checked route or a local blob: nothing for next/image to optimise. */}
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src={src}
        alt={name}
        onLoad={() => setLoaded(true)}
        onClick={(event) => event.stopPropagation()}
        className="max-h-full max-w-full select-none rounded-lg object-contain"
      />
    </>
  );
}
