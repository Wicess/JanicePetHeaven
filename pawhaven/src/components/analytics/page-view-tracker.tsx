"use client";

import { useEffect } from "react";
import { usePathname } from "next/navigation";

/**
 * Sends one page view per path per 30 minutes per tab. The dedupe lives here
 * so back/forward, re-renders and refreshes don't each cost a database write
 * — the single biggest lever on the analytics bill.
 */
const THROTTLE_MS = 30 * 60_000;
const SKIP = /^\/(admin|admin-login|api|account)(\/|$)/;

function utm() {
  const q = new URLSearchParams(window.location.search);
  const pick = (k: string) => q.get(`utm_${k}`)?.slice(0, 120) || undefined;
  const out = { source: pick("source"), medium: pick("medium"), campaign: pick("campaign"), term: pick("term"), content: pick("content") };
  return Object.values(out).some(Boolean) ? out : undefined;
}

export function sendPageView(kind: "page" | "404", page: string) {
  try {
    const key = `pbh_pv:${kind}:${page}`;
    const last = Number(sessionStorage.getItem(key) ?? 0);
    if (Date.now() - last < THROTTLE_MS) return;
    sessionStorage.setItem(key, String(Date.now()));
  } catch {
    // Private mode: send anyway, the server tolerates duplicates.
  }
  void fetch("/api/track/page", {
    method: "POST",
    keepalive: true,
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ kind, page, referer: document.referrer || null, utm: utm() }),
  }).catch(() => {});
}

export function PageViewTracker() {
  const pathname = usePathname();
  useEffect(() => {
    if (!pathname || SKIP.test(pathname)) return;
    // not-found.tsx renders this marker into the HTML, so it is in the DOM
    // before any effect runs, however the 404 was reached (full load or a
    // client navigation). A broken link is logged as a 404, not a page view.
    if (document.querySelector("[data-pbh-404]")) return;
    sendPageView("page", pathname);
  }, [pathname]);
  return null;
}

/** Mounted by not-found.tsx: logs the broken path instead of a page view. */
export function NotFoundTracker() {
  useEffect(() => {
    sendPageView("404", window.location.pathname);
  }, []);
  return <span data-pbh-404 hidden />;
}
