"use client";

import * as React from "react";
import { createPortal } from "react-dom";
import { Download, MoreVertical, PlusSquare, Share, Smartphone, X } from "lucide-react";
import { PawMark } from "@/components/brand/paw-mark";
import { cn } from "@/lib/utils";

/**
 * "Install app" for the site header.
 *
 * - Android / desktop Chrome & Edge: one tap opens the browser's own install
 *   prompt (the beforeinstallprompt event, captured in <head> before React
 *   loads — see PWA_CAPTURE_SCRIPT — because it fires only once, early).
 * - iPhone / iPad: Apple allows no install prompt, so the button opens a
 *   short guide to Share → Add to Home Screen.
 * - Android browsers with no prompt (Samsung Internet, Firefox): the same
 *   guide, with the menu steps for that browser.
 * - Already installed, or a browser that cannot install: the button hides.
 */

type InstallPromptEvent = Event & {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: "accepted" | "dismissed" }>;
};

declare global {
  interface Window {
    __pbhInstall?: InstallPromptEvent | null;
  }
}

/** Inline in <head>: catches the one-shot install event before hydration. */
export const PWA_CAPTURE_SCRIPT = `window.addEventListener('beforeinstallprompt',function(e){e.preventDefault();window.__pbhInstall=e;window.dispatchEvent(new Event('pbh:installable'))});window.addEventListener('appinstalled',function(){window.__pbhInstall=null});`;

type Mode = "hidden" | "prompt" | "ios" | "android-manual";
type Browser = "safari" | "chrome-ios" | "other-ios" | "samsung" | "firefox" | "other";

function detect(): { mode: Mode; browser: Browser } {
  const ua = navigator.userAgent;
  const standalone =
    window.matchMedia("(display-mode: standalone)").matches ||
    (navigator as Navigator & { standalone?: boolean }).standalone === true;
  if (standalone) return { mode: "hidden", browser: "other" };
  const ios = /iphone|ipad|ipod/i.test(ua) || (/macintosh/i.test(ua) && navigator.maxTouchPoints > 1);
  if (ios) {
    const browser: Browser = /crios|edgios/i.test(ua) ? "chrome-ios" : /fxios|opios/i.test(ua) ? "other-ios" : "safari";
    return { mode: "ios", browser };
  }
  if (window.__pbhInstall) return { mode: "prompt", browser: "other" };
  if (/android/i.test(ua)) {
    return { mode: "android-manual", browser: /samsungbrowser/i.test(ua) ? "samsung" : /firefox/i.test(ua) ? "firefox" : "other" };
  }
  return { mode: "hidden", browser: "other" };
}

export function useInstallApp() {
  const [state, setState] = React.useState<{ mode: Mode; browser: Browser }>({ mode: "hidden", browser: "other" });
  const [open, setOpen] = React.useState(false);

  React.useEffect(() => {
    const update = () => setState(detect());
    update();
    // Chrome on Android can fire the event a little after load.
    const late = window.setTimeout(update, 2500);
    const installed = () => setState({ mode: "hidden", browser: "other" });
    window.addEventListener("pbh:installable", update);
    window.addEventListener("appinstalled", installed);
    return () => {
      window.clearTimeout(late);
      window.removeEventListener("pbh:installable", update);
      window.removeEventListener("appinstalled", installed);
    };
  }, []);

  const install = React.useCallback(async () => {
    const ev = window.__pbhInstall;
    if (state.mode === "prompt" && ev) {
      await ev.prompt();
      const { outcome } = await ev.userChoice;
      window.__pbhInstall = null;
      setState(outcome === "accepted" ? { mode: "hidden", browser: "other" } : detect());
      return;
    }
    setOpen(true);
  }, [state.mode]);

  return { ...state, visible: state.mode !== "hidden", install, open, setOpen };
}

export function InstallAppButton({ variant = "header", className }: { variant?: "header" | "menu"; className?: string }) {
  const app = useInstallApp();
  if (!app.visible) return null;
  return (
    <>
      {variant === "header" ? (
        <button
          type="button"
          onClick={app.install}
          className={cn(
            // Phones: a 40px round icon, so the header keeps room for cart + menu.
            "group inline-flex h-10 w-10 flex-none items-center justify-center gap-2 rounded-full border border-teal/25 bg-teal-soft/70 text-sm font-semibold text-teal transition",
            "sm:w-auto sm:justify-start sm:pl-2.5 sm:pr-3.5",
            "hover:border-teal/50 hover:bg-teal-soft focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal focus-visible:ring-offset-2 focus-visible:ring-offset-cream-100",
            className,
          )}
          aria-label="Install the Janice Pet Heaven app"
        >
          <span className="grid size-6 place-items-center rounded-full bg-teal text-cream-50 transition group-hover:scale-105">
            <Download className="size-3.5" />
          </span>
          <span className="hidden sm:inline">Install app</span>
        </button>
      ) : (
        <button
          type="button"
          onClick={app.install}
          className={cn(
            "flex w-full items-center gap-3 rounded-2xl border border-teal/20 bg-teal-soft/60 px-4 py-3 text-left transition hover:bg-teal-soft",
            className,
          )}
        >
          <PawMark size={40} />
          <span className="min-w-0 flex-1">
            <span className="block font-display text-base tracking-tight text-ink">Get the Janice Pet Heaven app</span>
            <span className="block text-xs text-ink-muted">Free · opens full screen · new puppies first</span>
          </span>
          <Download className="size-5 text-teal" />
        </button>
      )}
      {app.open ? <InstallGuide mode={app.mode} browser={app.browser} onClose={() => app.setOpen(false)} /> : null}
    </>
  );
}

function Step({ n, icon, children }: { n: number; icon: React.ReactNode; children: React.ReactNode }) {
  return (
    <li className="flex items-center gap-4 rounded-2xl bg-cream-50 p-3.5 ring-1 ring-ink/[0.06]">
      <span className="grid size-10 flex-none place-items-center rounded-xl bg-teal-soft text-teal">{icon}</span>
      <span className="min-w-0 flex-1 text-[15px] leading-snug text-ink">{children}</span>
      <span className="flex-none font-display text-lg text-ink-muted/60 tabular-nums">{n}</span>
    </li>
  );
}

function InstallGuide({ mode, browser, onClose }: { mode: Mode; browser: Browser; onClose: () => void }) {
  const closeRef = React.useRef<HTMLButtonElement>(null);
  React.useEffect(() => {
    closeRef.current?.focus();
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    document.addEventListener("keydown", onKey);
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.removeEventListener("keydown", onKey);
      document.body.style.overflow = prev;
    };
  }, [onClose]);

  const ios = mode === "ios";
  const steps = ios
    ? [
        {
          icon: <Share className="size-5" />,
          text:
            browser === "chrome-ios" ? (
              <>Tap <strong>Share</strong> <Share className="inline size-4 align-[-2px]" /> in the address bar, top right</>
            ) : browser === "other-ios" ? (
              <>Open the browser menu and tap <strong>Share</strong> <Share className="inline size-4 align-[-2px]" /></>
            ) : (
              <>Tap <strong>Share</strong> <Share className="inline size-4 align-[-2px]" /> in Safari&apos;s toolbar</>
            ),
        },
        { icon: <PlusSquare className="size-5" />, text: <>Scroll down and choose <strong>Add to Home Screen</strong></> },
        { icon: <Smartphone className="size-5" />, text: <>Tap <strong>Add</strong>. Janice Pet Heaven appears on your home screen</> },
      ]
    : [
        {
          icon: <MoreVertical className="size-5" />,
          text: browser === "samsung" ? <>Tap the <strong>menu</strong> ☰ at the bottom right</> : <>Tap the browser <strong>menu</strong> ⋮ at the top right</>,
        },
        {
          icon: <PlusSquare className="size-5" />,
          text:
            browser === "samsung" ? (
              <>Choose <strong>Add page to</strong> → <strong>Home screen</strong></>
            ) : (
              <>Choose <strong>Install app</strong> or <strong>Add to Home screen</strong></>
            ),
        },
        { icon: <Smartphone className="size-5" />, text: <>Confirm. Janice Pet Heaven appears with your other apps</> },
      ];

  return createPortal(
    <div className="fixed inset-0 z-[70] flex items-end justify-center sm:items-center" role="dialog" aria-modal="true" aria-labelledby="install-title">
      <button type="button" aria-label="Close" onClick={onClose} className="absolute inset-0 bg-ink/45 backdrop-blur-[2px] motion-safe:animate-[fadeIn_200ms_ease-out]" />
      <div className="relative w-full max-w-md rounded-t-[28px] bg-cream-100 px-5 pb-[max(1.5rem,env(safe-area-inset-bottom))] pt-3 shadow-[0_-12px_40px_-12px_rgba(17,17,15,0.35)] motion-safe:animate-[sheetUp_320ms_cubic-bezier(0.16,1,0.3,1)] sm:rounded-[28px] sm:pb-6">
        <div aria-hidden className="mx-auto mb-4 h-1 w-10 rounded-full bg-ink/15 sm:hidden" />
        <button
          ref={closeRef}
          type="button"
          onClick={onClose}
          aria-label="Close"
          className="absolute right-4 top-4 grid size-9 place-items-center rounded-full text-ink-muted transition hover:bg-ink/5 hover:text-ink focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal"
        >
          <X className="size-5" />
        </button>

        <div className="flex items-center gap-4 pr-10">
          <span className="rounded-[18px] shadow-[0_8px_20px_-8px_rgba(31,106,120,0.6)]">
            <PawMark size={60} />
          </span>
          <div className="min-w-0">
            <h2 id="install-title" className="font-display text-2xl tracking-tight text-ink">
              Install Janice Pet Heaven
            </h2>
            <p className="text-sm text-ink-muted">Free · full screen · no app store needed</p>
          </div>
        </div>

        <p className="mt-5 text-[15px] leading-relaxed text-ink-soft">
          {ios
            ? "Add the app to your home screen in three taps. It opens full screen, like any other app."
            : "Your browser can add Janice Pet Heaven to your apps in a few taps."}
        </p>

        <ol className="mt-4 grid gap-2.5">
          {steps.map((s, i) => (
            <Step key={i} n={i + 1} icon={s.icon}>
              {s.text}
            </Step>
          ))}
        </ol>

        {ios && browser === "safari" ? (
          <p className="mt-4 flex items-center justify-center gap-1.5 text-xs text-ink-muted">
            <Share className="size-3.5" /> The Share button is at the bottom of the screen on iPhone, top right on iPad.
          </p>
        ) : null}

        <button
          type="button"
          onClick={onClose}
          className="mt-5 h-12 w-full rounded-full bg-ink text-sm font-semibold text-cream-50 transition hover:bg-ink-soft focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal focus-visible:ring-offset-2"
        >
          Got it
        </button>
      </div>
    </div>,
    document.body,
  );
}

/** Registers /sw.js in production. Mounted once in the root layout. */
export function ServiceWorkerRegistration() {
  React.useEffect(() => {
    if (process.env.NODE_ENV !== "production" || !("serviceWorker" in navigator)) return;
    const register = () => navigator.serviceWorker.register("/sw.js", { scope: "/" }).catch(() => {});
    if (document.readyState === "complete") register();
    else window.addEventListener("load", register, { once: true });
  }, []);
  return null;
}
