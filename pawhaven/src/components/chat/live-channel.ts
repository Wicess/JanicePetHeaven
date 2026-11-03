"use client";

import { isPresent, subscribePresence } from "@/components/chat/presence";

/**
 * ONE shared EventSource to ntfy.sh for the whole page, carrying the empty
 * "something changed" pings the server publishes (src/lib/chat/live-topic.ts).
 * Ported from Splash Republic's live-channel.ts.
 *
 * Why: Neon bills every hour the database is awake and only suspends after
 * ~5 minutes with zero queries, and the owner keeps it on the free plan. A
 * chat that checks the database on a timer keeps it up for as long as anyone
 * has a tab open. The stream costs the database nothing; the database is
 * asked only when a ping says there is something to fetch.
 *
 * Every consumer (the unread watcher, an open chat, the admin inbox)
 * registers a topic here and they share one connection
 * (`https://ntfy.sh/<topic>[,<topic>]/sse`), open only while somebody is
 * present (presence.ts). When it will not connect (blocked network, ntfy
 * down), `isLive()` stays false and consumers fall back to a slow timer.
 */

const SERVER = "https://ntfy.sh";
/** Consecutive failed attempts before giving up for a while and leaving it to the fallback. */
const MAX_FAILURES = 4;
const RETRY_AFTER_MS = 5 * 60_000;

type Listener = () => void;

const byTopic = new Map<string, Set<Listener>>();
const statusListeners = new Set<Listener>();

let source: EventSource | null = null;
let sourceTopics: readonly string[] = [];
let connected = false;
let failures = 0;
let hadError = false;
let retryTimer: number | undefined;
let unwirePresence: (() => void) | null = null;

function setConnected(next: boolean): void {
  if (connected === next) return;
  connected = next;
  for (const listener of [...statusListeners]) listener();
}

function emit(topic: string | undefined): void {
  const targets = topic ? [topic] : [...byTopic.keys()];
  for (const t of targets) for (const listener of [...(byTopic.get(t) ?? [])]) listener();
}

function wanted(): string[] {
  return [...byTopic.keys()].filter((t) => (byTopic.get(t)?.size ?? 0) > 0).sort();
}

function close(): void {
  if (source) {
    source.close();
    source = null;
  }
  sourceTopics = [];
  setConnected(false);
}

function open(topics: readonly string[]): void {
  const es = new EventSource(`${SERVER}/${topics.map(encodeURIComponent).join(",")}/sse`);
  source = es;
  sourceTopics = topics;
  es.onopen = () => {
    if (source !== es) return;
    const recovered = hadError;
    hadError = false;
    failures = 0;
    setConnected(true);
    // Back after a dropped connection: a ping may have been missed meanwhile.
    if (recovered) emit(undefined);
  };
  // ntfy names its "open" and "keepalive" events, so only real pings land here.
  es.onmessage = (event: MessageEvent<string>) => {
    if (source !== es) return;
    let topic: string | undefined;
    try {
      const data = JSON.parse(event.data) as { event?: string; topic?: string };
      if (data.event && data.event !== "message") return;
      topic = typeof data.topic === "string" ? data.topic : undefined;
    } catch {
      return;
    }
    emit(topic);
  };
  es.onerror = () => {
    if (source !== es) return;
    hadError = true;
    failures += 1;
    setConnected(false);
    // The browser retries by itself while CONNECTING; stop once it keeps failing.
    if (es.readyState === EventSource.CLOSED || failures >= MAX_FAILURES) {
      close();
      if (retryTimer === undefined) {
        retryTimer = window.setTimeout(() => {
          retryTimer = undefined;
          failures = 0;
          reconcile();
        }, RETRY_AFTER_MS);
      }
    }
  };
}

function reconcile(): void {
  const topics = wanted();
  if (topics.length === 0 && unwirePresence) {
    unwirePresence();
    unwirePresence = null;
  } else if (topics.length > 0 && !unwirePresence) {
    unwirePresence = subscribePresence(() => reconcile());
  }
  if (
    topics.length === 0 ||
    typeof EventSource === "undefined" ||
    failures >= MAX_FAILURES ||
    !isPresent()
  ) {
    close();
    return;
  }
  if (source && topics.join(",") === sourceTopics.join(",")) return;
  close();
  open(topics);
}

/** Be told whenever `topic` is pinged. Returns the unsubscribe. */
export function watchLive(topic: string, listener: Listener): () => void {
  let set = byTopic.get(topic);
  if (!set) byTopic.set(topic, (set = new Set()));
  set.add(listener);
  reconcile();
  return () => {
    const current = byTopic.get(topic);
    current?.delete(listener);
    if (current && current.size === 0) byTopic.delete(topic);
    reconcile();
  };
}

/** Whether pings for `topic` are arriving right now (so fallback timers stand down). */
export function isLive(topic: string | null | undefined): boolean {
  return Boolean(topic) && connected && sourceTopics.includes(topic as string);
}

export function subscribeLiveStatus(listener: Listener): () => void {
  statusListeners.add(listener);
  return () => {
    statusListeners.delete(listener);
  };
}
