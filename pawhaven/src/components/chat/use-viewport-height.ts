"use client";

import { useEffect } from "react";

/**
 * Keeps the chat sized to the space the phone keyboard actually leaves.
 *
 * `100dvh` knows nothing about the keyboard: when it opens, the layout keeps
 * its full height, the browser scrolls the focused field into view and the
 * conversation slides off the top. visualViewport reports the real visible
 * rectangle, so this publishes it as `--app-vh` (and iOS's keyboard offset as
 * `--app-vv-top`) for `.chat-card` in globals.css. A style write rather than
 * React state, so a keyboard animation re-renders nothing.
 */
export function useViewportHeight(enabled = true) {
  useEffect(() => {
    if (!enabled) return;
    const vv = window.visualViewport;
    const root = document.documentElement;
    const apply = () => {
      root.style.setProperty("--app-vh", `${Math.round(vv?.height ?? window.innerHeight)}px`);
      root.style.setProperty("--app-vv-top", `${Math.round(vv?.offsetTop ?? 0)}px`);
    };
    apply();
    vv?.addEventListener("resize", apply);
    vv?.addEventListener("scroll", apply);
    window.addEventListener("orientationchange", apply);
    return () => {
      vv?.removeEventListener("resize", apply);
      vv?.removeEventListener("scroll", apply);
      window.removeEventListener("orientationchange", apply);
      root.style.removeProperty("--app-vh");
      root.style.removeProperty("--app-vv-top");
    };
  }, [enabled]);
}
