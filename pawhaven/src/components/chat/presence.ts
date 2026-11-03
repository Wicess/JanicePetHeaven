"use client";

/**
 * Is somebody actually here? One answer for the whole page, shared by the live
 * stream (live-channel.ts) and every chat consumer, so they all pause and
 * resume together.
 *
 *   present = tab visible AND real input within the last 3 minutes
 *
 * Real input is pointerdown / keydown / touchstart / wheel, plus focusing or
 * showing the tab. Never `scroll` or `mousemove`: auto-moving carousels and a
 * cursor resting over the window fire those forever, which is exactly how an
 * unattended tab used to keep the database awake (cost playbook).
 *
 * The only timer here is the one that notices the 3 minutes have passed; it
 * fetches nothing.
 */

export const IDLE_AFTER_MS = 3 * 60_000;
const ACTIVITY = ["pointerdown", "keydown", "touchstart", "wheel"] as const;

type Listener = (present: boolean) => void;

const listeners = new Set<Listener>();
let lastActivity = Date.now();
let present = true;
let idleTimer: number | undefined;
let wired = false;

function compute(): boolean {
  return document.visibilityState === "visible" && Date.now() - lastActivity < IDLE_AFTER_MS;
}

function update(): void {
  const next = compute();
  if (next !== present) {
    present = next;
    for (const listener of [...listeners]) listener(present);
  }
  armIdle();
}

function armIdle(): void {
  if (idleTimer !== undefined) window.clearTimeout(idleTimer);
  idleTimer = undefined;
  if (!present) return;
  idleTimer = window.setTimeout(update, Math.max(1000, lastActivity + IDLE_AFTER_MS - Date.now() + 50));
}

function onActivity(): void {
  lastActivity = Date.now();
  // Only an idle → active change needs work; an active page just moves the deadline,
  // which the idle timer re-reads when it fires.
  if (!present) update();
}

function onVisibility(): void {
  if (document.visibilityState === "visible") lastActivity = Date.now();
  update();
}

function wire(): void {
  if (wired || typeof window === "undefined") return;
  wired = true;
  lastActivity = Date.now();
  present = compute();
  for (const event of ACTIVITY) window.addEventListener(event, onActivity, { passive: true });
  window.addEventListener("focus", onActivity);
  document.addEventListener("visibilitychange", onVisibility);
  armIdle();
}

export function isPresent(): boolean {
  if (typeof document === "undefined") return false;
  wire();
  // The idle timer may be a moment late; answer from the clock.
  return compute();
}

/** Told on every present ↔ away change. Returns the unsubscribe. */
export function subscribePresence(listener: Listener): () => void {
  wire();
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}
