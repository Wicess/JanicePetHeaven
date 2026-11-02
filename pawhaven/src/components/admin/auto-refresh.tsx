"use client";

import { useEffect, useRef } from "react";
import { useRouter } from "next/navigation";

/**
 * Keeps an always-open dashboard current WITHOUT keeping the database awake.
 *
 * Neon bills while the database is awake and only suspends after ~5 minutes
 * with zero queries; a dashboard left open on a second monitor that refreshes
 * on a timer pins it on all day. So this refreshes only while the tab is
 * visible AND someone touched it in the last `idleAfterSeconds`, and catches
 * up immediately when they come back (focus / tab shown).
 *
 * Only deliberate input counts as activity (pointer/key/touch/wheel). Scroll
 * and mousemove are excluded: auto-moving carousels and a cursor merely
 * resting over the window fire them constantly, which kept an unattended
 * dashboard "active" — and the database awake — indefinitely.
 */
const MIN_GAP_MS = 3_000;

export function AutoRefresh({
  intervalSeconds = 45,
  idleAfterSeconds = 60,
}: {
  intervalSeconds?: number;
  idleAfterSeconds?: number;
}) {
  const router = useRouter();
  const lastActive = useRef(Date.now());
  const lastRefresh = useRef(Date.now());

  useEffect(() => {
    const idleMs = Math.max(30, idleAfterSeconds) * 1000;
    const refresh = () => {
      if (Date.now() - lastRefresh.current < MIN_GAP_MS) return;
      lastRefresh.current = Date.now();
      router.refresh();
    };
    const touch = () => {
      lastActive.current = Date.now();
    };
    const back = () => {
      if (document.visibilityState !== "visible") return;
      touch();
      refresh();
    };
    const events = ["pointerdown", "keydown", "touchstart", "wheel"] as const;
    events.forEach((e) => window.addEventListener(e, touch, { passive: true }));
    document.addEventListener("visibilitychange", back);
    window.addEventListener("focus", back);

    const id = window.setInterval(() => {
      if (document.visibilityState !== "visible") return;
      if (Date.now() - lastActive.current > idleMs) return;
      refresh();
    }, Math.max(30, intervalSeconds) * 1000);

    return () => {
      window.clearInterval(id);
      events.forEach((e) => window.removeEventListener(e, touch));
      document.removeEventListener("visibilitychange", back);
      window.removeEventListener("focus", back);
    };
  }, [router, intervalSeconds, idleAfterSeconds]);

  return null;
}
