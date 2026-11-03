"use client";

import { useEffect, useRef } from "react";
import { isLive, subscribeLiveStatus, watchLive } from "@/components/chat/live-channel";
import { isPresent, subscribePresence } from "@/components/chat/presence";

/**
 * Keep something in sync with the database WITHOUT polling it while the live
 * stream is up.
 *
 *   · a ping on `topic`                 → sync now
 *   · the visitor comes back (focus, tab shown, first input after 3 min idle)
 *                                       → sync once, to catch up
 *   · the stream is down or unsupported → sync every `fallbackMs`, and only
 *                                         while somebody is present
 *   · no topic                          → nothing at all
 *
 * The fallback timer is not even armed while pings are arriving.
 */
export function useLiveSync({
  topic,
  enabled = true,
  fallbackMs,
  onSync,
}: {
  topic: string | null | undefined;
  enabled?: boolean;
  fallbackMs: number;
  onSync: () => Promise<unknown> | unknown;
}) {
  const syncRef = useRef(onSync);
  useEffect(() => {
    syncRef.current = onSync;
  }, [onSync]);

  useEffect(() => {
    if (!enabled || !topic) return;
    let cancelled = false;
    let timer: number | undefined;
    let inFlight = false;
    let again = false;

    const run = async () => {
      if (cancelled) return;
      // A ping that lands mid-fetch is not dropped: one more fetch follows.
      if (inFlight) {
        again = true;
        return;
      }
      inFlight = true;
      try {
        await syncRef.current();
      } catch {
        // The next ping or return catches up.
      } finally {
        inFlight = false;
      }
      if (again && !cancelled) {
        again = false;
        void run();
      }
    };

    const schedule = () => {
      if (timer !== undefined) window.clearTimeout(timer);
      timer = undefined;
      if (cancelled || isLive(topic) || !isPresent()) return;
      timer = window.setTimeout(async () => {
        timer = undefined;
        if (!isLive(topic) && isPresent()) await run();
        schedule();
      }, fallbackMs);
    };

    const stopLive = watchLive(topic, () => void run());
    const stopStatus = subscribeLiveStatus(schedule);
    const stopPresence = subscribePresence((present) => {
      if (present) void run();
      schedule();
    });
    schedule();

    return () => {
      cancelled = true;
      if (timer !== undefined) window.clearTimeout(timer);
      stopLive();
      stopStatus();
      stopPresence();
    };
  }, [enabled, topic, fallbackMs]);
}
