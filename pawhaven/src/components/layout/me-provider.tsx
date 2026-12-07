"use client";

import * as React from "react";
import { HINT_CART, HINT_SESSION } from "@/lib/visitor-hint";

export type Me = {
  user: { name: string | null; email: string; image: string | null; role: string } | null;
  cartCount: number;
  savedPetIds: string[];
};

const EMPTY: Me = { user: null, cartCount: 0, savedPetIds: [] };
const MeContext = React.createContext<Me>(EMPTY);

/** Ask the header and save buttons to re-read /api/me (after add-to-cart, sign-in…). */
export function refreshMe() {
  if (typeof window !== "undefined") window.dispatchEvent(new Event("me:refresh"));
}

const hasHint = () =>
  typeof document !== "undefined" &&
  document.cookie.split("; ").some((c) => c === `${HINT_SESSION}=1` || c === `${HINT_CART}=1`);

/**
 * Pages are cached for everyone, so the per-visitor state arrives here, in
 * the browser, after the page has already painted. Anonymous visitors (no
 * hint cookie) never make the request.
 */
export function MeProvider({ children }: { children: React.ReactNode }) {
  const [me, setMe] = React.useState<Me>(EMPTY);

  React.useEffect(() => {
    let live = true;
    const load = (force = false) => {
      if (!force && !hasHint()) return;
      fetch("/api/me", { credentials: "same-origin", cache: "no-store" })
        .then((r) => (r.ok ? r.json() : EMPTY))
        .then((m: Me) => live && setMe(m))
        .catch(() => {});
    };
    // Sessions and carts from before the hint cookies existed have no flag:
    // ask once per browser so /api/me can set it, then never again.
    let first = false;
    try {
      first = !localStorage.getItem("jph_me_v1");
      if (first) localStorage.setItem("jph_me_v1", "1");
    } catch {}
    load(first);
    const onRefresh = () => load(true);
    window.addEventListener("me:refresh", onRefresh);
    return () => {
      live = false;
      window.removeEventListener("me:refresh", onRefresh);
    };
  }, []);

  return <MeContext.Provider value={me}>{children}</MeContext.Provider>;
}

export const useMe = () => React.useContext(MeContext);
