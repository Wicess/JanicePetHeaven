"use client";

import { useEffect, useRef } from "react";
import { cn } from "@/lib/utils";

/** A small curated tray — courtesy and puppy talk, no picker dependency. */
export const EMOJIS = [
  "🙂", "😊", "😍", "🥰", "😂", "😅", "😉", "🤗",
  "👍", "👌", "🙏", "🙌", "👋", "✅", "❤️", "✨",
  "🐶", "🐕", "🐩", "🐾", "🦴", "🏡", "📅", "📸",
] as const;

export function EmojiTray({
  onPick,
  onClose,
  className,
}: {
  onPick: (emoji: string) => void;
  onClose: () => void;
  className?: string;
}) {
  const ref = useRef<HTMLDivElement>(null);

  // Escape or any press outside closes it. The toggle stops its own press
  // from reaching here, so tapping it again closes rather than re-opens.
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        e.stopPropagation();
        onClose();
      }
    };
    const onDown = (e: PointerEvent) => {
      if (ref.current && !ref.current.contains(e.target as Node)) onClose();
    };
    window.addEventListener("keydown", onKey, true);
    window.addEventListener("pointerdown", onDown);
    return () => {
      window.removeEventListener("keydown", onKey, true);
      window.removeEventListener("pointerdown", onDown);
    };
  }, [onClose]);

  return (
    <div
      ref={ref}
      role="group"
      aria-label="Insert an emoji"
      className={cn(
        "chat-pop-in z-30 grid w-64 grid-cols-8 gap-0.5 rounded-2xl border border-ink/10 bg-cream-50 p-2 shadow-[0_18px_40px_-18px_rgba(17,17,15,0.35)]",
        className,
      )}
    >
      {EMOJIS.map((emoji) => (
        <button
          key={emoji}
          type="button"
          onClick={() => onPick(emoji)}
          aria-label={`Insert ${emoji}`}
          className="grid size-7 place-items-center rounded-lg text-lg leading-none transition hover:bg-cream-200"
        >
          {emoji}
        </button>
      ))}
    </div>
  );
}
