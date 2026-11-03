/**
 * How many team messages the visitor has not read, as the browser last heard,
 * for the launcher's badge. Client-only.
 *
 * `hasThread` decides whether anything is fetched at all: only a browser that
 * has a conversation ever asks the server for unread messages. Everyone else
 * costs the database nothing.
 */

type Listener = () => void;

const THREAD_KEY = "pbh-chat-thread";
let unread = 0;
const listeners = new Set<Listener>();

export function subscribeUnread(listener: Listener): () => void {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}

export const getUnread = (): number => unread;
export const getUnreadServer = (): number => 0;

export function setUnread(next: number): void {
  const value = Math.max(0, Math.floor(next));
  if (value === unread) return;
  unread = value;
  for (const listener of [...listeners]) listener();
}

export function markHasThread(): void {
  try {
    localStorage.setItem(THREAD_KEY, "1");
  } catch {
    // Private mode: the badge simply stays off between page loads.
  }
}

export function forgetThread(): void {
  try {
    localStorage.removeItem(THREAD_KEY);
  } catch {
    // Nothing stored.
  }
}

export function hasThread(): boolean {
  try {
    return localStorage.getItem(THREAD_KEY) === "1";
  } catch {
    return false;
  }
}

/*
  The conversation's live topic (src/lib/chat/live-topic.ts), learned from
  /api/chat/unread or /api/chat/poll — whichever answers first — and shared by
  the unread watcher and an open chat so both follow it if it changes (a
  deleted conversation, a new one).
*/
let topic: string | null = null;
const topicListeners = new Set<Listener>();

export function subscribeTopic(listener: Listener): () => void {
  topicListeners.add(listener);
  return () => {
    topicListeners.delete(listener);
  };
}

export const getTopic = (): string | null => topic;
export const getTopicServer = (): string | null => null;

export function setTopic(next: string | null | undefined): void {
  const value = next || null;
  if (value === topic) return;
  topic = value;
  for (const listener of [...topicListeners]) listener();
}
