"use client";

import { useCallback, useEffect, useState, useSyncExternalStore } from "react";
import {
  getChatUiOpen,
  getChatUiServerSnapshot,
  openChat,
  subscribeChatUi,
} from "@/lib/chat/chat-ui";
import {
  forgetThread,
  getTopic,
  getTopicServer,
  getUnread,
  hasThread,
  setTopic,
  setUnread,
  subscribeTopic,
} from "@/lib/chat/unread-store";
import { useLiveSync } from "@/components/chat/use-live-sync";

/** Only while the live stream is unavailable. */
const FALLBACK_MS = 60_000;

/**
 * Keeps the launcher's unread badge current while the chat is closed, and
 * when a new team reply arrives, opens the pop-up onto it.
 *
 * Cost first: a visitor with no conversation fetches NOTHING, ever. One with
 * a conversation makes one small read per full page load (to learn the count
 * and the conversation's live topic), then only when that topic is pinged —
 * the team wrote — or they come back to the tab after being away.
 */
export function UnreadWatcher() {
  const open = useSyncExternalStore(subscribeChatUi, getChatUiOpen, getChatUiServerSnapshot);
  const topic = useSyncExternalStore(subscribeTopic, getTopic, getTopicServer);
  const [known, setKnown] = useState(false);

  const check = useCallback(async () => {
    if (!hasThread() || getChatUiOpen()) return;
    try {
      const response = await fetch("/api/chat/unread", { cache: "no-store" });
      if (!response.ok) return;
      const data = (await response.json()) as { unread: number; hasThread: boolean; topic?: string | null };
      if (!data.hasThread) {
        forgetThread();
        setTopic(null);
        setUnread(0);
        return;
      }
      setTopic(data.topic);
      const before = getUnread();
      setUnread(data.unread);
      // A new reply from the team: the pop-up opening IS the notification.
      if (data.unread > before && !getChatUiOpen()) openChat();
    } catch {
      // Offline: the next ping or return catches up.
    }
  }, []);

  // Once per page load, and only for a browser that has a conversation.
  useEffect(() => {
    if (!hasThread()) return;
    setKnown(true);
    void check();
  }, [check]);

  useLiveSync({ topic, enabled: (known || Boolean(topic)) && !open, fallbackMs: FALLBACK_MS, onSync: check });

  return null;
}
