"use client";

import { useEffect, useRef, useState, useSyncExternalStore } from "react";
import { MessageCircle } from "lucide-react";
import {
  closeChat,
  getChatUiOpen,
  getChatUiServerSnapshot,
  openChat,
  subscribeChatUi,
} from "@/lib/chat/chat-ui";
import { cn } from "@/lib/utils";
import { ChatPanel } from "./chat-panel";
import { getUnread, getUnreadServer, subscribeUnread } from "@/lib/chat/unread-store";
import { ChatUnreadBadge } from "./unread-badge";
import { useViewportHeight } from "./use-viewport-height";

const PHONE = "(max-width: 767px)";
const FAB_KEY = "pbh_chat_fab";

/**
 * The floating launcher and the pop-up card around the conversation (ported
 * from Splash Republic's chat-widget.tsx).
 *
 *  · Desktop: a labelled pill bottom-right, opening a corner card.
 *  · Phone: a round button; the card is nearly full width, sits above the
 *    keyboard (visual viewport, .chat-card in globals.css), can be dragged by
 *    its header, and the page behind it does not scroll.
 *
 * Mounted lazily after the page goes idle (chat-deferred.tsx), never on admin
 * pages. Esc closes; focus goes back to the launcher.
 */
export function ChatWidget() {
  const open = useSyncExternalStore(subscribeChatUi, getChatUiOpen, getChatUiServerSnapshot);
  const launcherRef = useRef<HTMLButtonElement>(null);
  const wasOpen = useRef(false);

  // `?openchat=1` opens the chat (a link in an email, say), then is stripped so
  // a refresh or a shared link does not keep re-opening it.
  useEffect(() => {
    const url = new URL(window.location.href);
    if (url.searchParams.get("openchat") === "1") {
      openChat();
      url.searchParams.delete("openchat");
      window.history.replaceState(window.history.state, "", url.toString());
    }
  }, []);

  useViewportHeight(open);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") closeChat();
    };
    window.addEventListener("keydown", onKey);
    // On a phone the card sits over the page; the page behind must not scroll.
    const phone = window.matchMedia(PHONE).matches;
    const html = document.documentElement;
    const previous = { body: document.body.style.overflow, html: html.style.overflow };
    if (phone) {
      document.body.style.overflow = "hidden";
      html.style.overflow = "hidden";
    }
    return () => {
      window.removeEventListener("keydown", onKey);
      if (phone) {
        document.body.style.overflow = previous.body;
        html.style.overflow = previous.html;
      }
    };
  }, [open]);

  /*
    A smooth open AND close: the card stays mounted for its exit animation.
    Under prefers-reduced-motion the global rule in globals.css shortens every
    animation to ~0ms, so the card simply appears and disappears.
  */
  const [shown, setShown] = useState(open);
  const [leaving, setLeaving] = useState(false);
  useEffect(() => {
    if (open) {
      setShown(true);
      setLeaving(false);
      wasOpen.current = true;
      return;
    }
    if (!shown) return;
    setLeaving(true);
    // Backstop in case the exit animation never runs (a hidden tab).
    const timer = window.setTimeout(() => {
      setShown(false);
      setLeaving(false);
    }, 600);
    return () => window.clearTimeout(timer);
  }, [open, shown]);

  // Focus returns to the launcher once the card has gone.
  useEffect(() => {
    if (!shown && wasOpen.current) {
      wasOpen.current = false;
      launcherRef.current?.focus({ preventScroll: true });
    }
  }, [shown]);

  const onCardAnimationEnd = (event: React.AnimationEvent<HTMLDivElement>) => {
    if (!leaving || event.target !== event.currentTarget) return;
    setShown(false);
    setLeaving(false);
  };

  /*
    On a phone the card moves with a finger: press the header (not its
    buttons) and drag. It always stays fully on screen and opens in its usual
    place next time. `translate`, not `transform`, so it never fights the
    open/close animations.
  */
  const [offset, setOffset] = useState({ x: 0, y: 0 });
  const drag = useRef<{ id: number; x: number; y: number; base: { x: number; y: number }; rect: DOMRect } | null>(
    null,
  );
  useEffect(() => {
    if (!shown) setOffset({ x: 0, y: 0 });
  }, [shown]);
  const onPointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!window.matchMedia(PHONE).matches) return;
    const target = e.target as Element;
    if (!target.closest("header") || target.closest("button, a, input, textarea")) return;
    drag.current = {
      id: e.pointerId,
      x: e.clientX,
      y: e.clientY,
      base: offset,
      rect: e.currentTarget.getBoundingClientRect(),
    };
    e.currentTarget.setPointerCapture(e.pointerId);
  };
  const onPointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    const d = drag.current;
    if (!d || d.id !== e.pointerId) return;
    const clamp = (v: number, lo: number, hi: number) => Math.min(Math.max(v, lo), hi);
    const vw = window.visualViewport?.width ?? window.innerWidth;
    const vh = window.visualViewport?.height ?? window.innerHeight;
    const dx = clamp(e.clientX - d.x, 6 - d.rect.left, vw - 6 - d.rect.right);
    const dy = clamp(e.clientY - d.y, 6 - d.rect.top, vh - 6 - d.rect.bottom);
    setOffset({ x: d.base.x + dx, y: d.base.y + dy });
  };
  const onPointerUp = (e: React.PointerEvent<HTMLDivElement>) => {
    if (drag.current?.id === e.pointerId) drag.current = null;
  };

  /*
    The launcher can be dragged out of the way (WHAM-style), on a phone or a
    desktop. It stays fully on screen, a drag never opens the chat, and the
    spot is remembered in this browser.
  */
  const unread = useSyncExternalStore(subscribeUnread, getUnread, getUnreadServer);
  const fabRef = useRef<HTMLDivElement>(null);
  const [fab, setFab] = useState({ x: 0, y: 0 });
  const fabDrag = useRef<{ id: number; x: number; y: number; base: { x: number; y: number }; rect: DOMRect } | null>(
    null,
  );
  const fabDragged = useRef(false);
  const clampFab = (p: { x: number; y: number }, rect: DOMRect, base: { x: number; y: number }) => {
    const vw = window.innerWidth;
    const vh = window.innerHeight;
    // rect was measured at `base`; the element's natural box is rect minus base.
    const left = rect.left - base.x;
    const top = rect.top - base.y;
    return {
      x: Math.min(Math.max(p.x, 8 - left), vw - 8 - (left + rect.width)),
      y: Math.min(Math.max(p.y, 8 - top), vh - 8 - (top + rect.height)),
    };
  };
  useEffect(() => {
    if (shown) return;
    const el = fabRef.current;
    if (!el) return;
    try {
      const saved = JSON.parse(localStorage.getItem(FAB_KEY) ?? "null") as { x?: number; y?: number } | null;
      if (saved) setFab(clampFab({ x: saved.x ?? 0, y: saved.y ?? 0 }, el.getBoundingClientRect(), { x: 0, y: 0 }));
    } catch {
      /* no storage: the button starts in its corner */
    }
    // Re-read once per mount of the launcher only.
  }, [shown]);
  const onFabDown = (e: React.PointerEvent<HTMLDivElement>) => {
    if (e.button !== 0) return;
    fabDragged.current = false;
    fabDrag.current = { id: e.pointerId, x: e.clientX, y: e.clientY, base: fab, rect: e.currentTarget.getBoundingClientRect() };
  };
  const onFabMove = (e: React.PointerEvent<HTMLDivElement>) => {
    const d = fabDrag.current;
    if (!d || d.id !== e.pointerId) return;
    const dx = e.clientX - d.x;
    const dy = e.clientY - d.y;
    if (!fabDragged.current && Math.hypot(dx, dy) < 6) return;
    if (!fabDragged.current) {
      fabDragged.current = true;
      e.currentTarget.setPointerCapture(e.pointerId);
    }
    setFab(clampFab({ x: d.base.x + dx, y: d.base.y + dy }, d.rect, d.base));
  };
  const onFabUp = (e: React.PointerEvent<HTMLDivElement>) => {
    if (fabDrag.current?.id !== e.pointerId) return;
    fabDrag.current = null;
    if (fabDragged.current) {
      try {
        localStorage.setItem(FAB_KEY, JSON.stringify(fab));
      } catch {
        /* no storage */
      }
    }
  };

  return (
    <>
      {!shown ? (
        <div
          ref={fabRef}
          onPointerDown={onFabDown}
          onPointerMove={onFabMove}
          onPointerUp={onFabUp}
          onPointerCancel={onFabUp}
          onClickCapture={(e) => {
            // A drag must not also open the chat.
            if (fabDragged.current) {
              e.preventDefault();
              e.stopPropagation();
              fabDragged.current = false;
            }
          }}
          style={{ translate: `${fab.x}px ${fab.y}px` }}
          className="fixed bottom-[calc(1rem+env(safe-area-inset-bottom))] right-4 z-[45] touch-none md:bottom-6 md:right-6"
        >
          {/* Soft rings rolling out from the button across the page. Stopped
              while a reply is waiting, where the still badge reads as more urgent. */}
          {unread === 0
            ? [0, 1.6, 3.2].map((delay) => (
                <span key={delay} aria-hidden className="chat-pulse" style={{ animationDelay: `${delay}s` }} />
              ))
            : null}
          <button
            ref={launcherRef}
            type="button"
            onClick={openChat}
            aria-label="Chat with us"
            className={cn(
              "chat-launcher-in chat-beam chat-beam-strong relative inline-flex h-12 items-center justify-center gap-2 rounded-full px-4",
              "bg-teal text-sm font-semibold text-cream-50 ring-1 ring-cream-50/30",
              "shadow-[0_16px_34px_-14px_rgba(18,75,87,0.85)] transition-[transform,background-color,box-shadow] duration-300 ease-out-expo",
              "hover:-translate-y-0.5 hover:bg-teal-dark active:scale-95",
              "md:h-auto md:min-h-12 md:px-5",
            )}
          >
            <MessageCircle className="size-5" aria-hidden />
            {/* Labelled on phones too: an icon-only circle read as decoration. */}
            <span className="md:hidden">Chat</span>
            <span className="hidden md:inline">Chat with us</span>
            <ChatUnreadBadge className="-right-1.5 -top-1.5 z-40" />
          </button>
        </div>
      ) : null}

      {shown ? (
        <>
          {/* Phone: the site stays visible behind the card; tapping it closes the chat. */}
          <button
            type="button"
            tabIndex={-1}
            aria-label="Close chat"
            onClick={closeChat}
            className={cn(
              "fixed inset-0 z-[45] cursor-default touch-none bg-ink/40 backdrop-blur-[2px] md:hidden",
              leaving ? "chat-fade-out" : "chat-fade-in",
            )}
          />
          <div
            onAnimationEnd={onCardAnimationEnd}
            onPointerDown={onPointerDown}
            onPointerMove={onPointerMove}
            onPointerUp={onPointerUp}
            onPointerCancel={onPointerUp}
            style={{ translate: `${offset.x}px ${offset.y}px` }}
            className={cn(
              "chat-card chat-beam fixed z-[46] origin-bottom-right overflow-hidden rounded-3xl bg-cream-100 ring-1 ring-ink/10",
              "shadow-[0_30px_70px_-26px_rgba(17,17,15,0.55)]",
              // Phone: nearly the full width; height and top from .chat-card.
              "left-2 right-2",
              "md:bottom-6 md:left-auto md:right-6 md:top-auto md:h-[min(600px,calc(100dvh-3rem))] md:w-[380px]",
              leaving ? "chat-card-out" : "chat-card-in",
            )}
          >
            <ChatPanel open={open} onClose={closeChat} />
          </div>
        </>
      ) : null}
    </>
  );
}
