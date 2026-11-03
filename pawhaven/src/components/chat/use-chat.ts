"use client";

import { useCallback, useEffect, useRef, useState, useSyncExternalStore } from "react";
import {
  getTopic,
  getTopicServer,
  markHasThread,
  setTopic,
  setUnread,
  subscribeTopic,
} from "@/lib/chat/unread-store";
import { shrinkPhoto } from "@/components/chat/shrink-photo";
import { useLiveSync } from "@/components/chat/use-live-sync";

/**
 * Customer-side chat state: history, live updates, optimistic sending.
 * Ported from Splash Republic's use-chat.ts, with its open-panel 3-second
 * poll REMOVED:
 *
 *   · panel opens                         → one fetch
 *   · the team writes / edits / reads     → a ping on the conversation's topic,
 *                                           then one fetch
 *   · the visitor comes back to the tab   → one catch-up fetch
 *   · live stream unavailable             → a fetch every 15s while present
 *   · no conversation yet                 → nothing after the first fetch
 *   · panel closed                        → nothing here (unread-watcher.tsx)
 */

export interface ChatAttachmentView {
  readonly type: string;
  readonly name: string;
}

export interface ChatMessage {
  readonly id: string;
  readonly sender: "CUSTOMER" | "ADMIN" | "SYSTEM";
  readonly body: string;
  readonly createdAt: string;
  readonly receipt: "sent" | "delivered";
  readonly attachment: ChatAttachmentView | null;
  readonly edited: boolean;
  readonly deleted: boolean;
  /** Optimistic row not yet acknowledged by the server. */
  readonly pending?: boolean;
  /** The send failed. The text stays on screen so nothing typed is lost. */
  readonly failed?: boolean;
  /** A local preview for an optimistic photo, before the server has it. */
  readonly localPreview?: string;
}

const FALLBACK_MS = 15_000;

type PollResponse = {
  messages?: ChatMessage[];
  changes?: ChatMessage[];
  receipts?: string[];
  publicId?: string | null;
  topic?: string | null;
  hasEmail?: boolean;
  attachments?: boolean;
  unavailable?: boolean;
};

export function useChat({ open }: { open: boolean }) {
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [publicId, setPublicId] = useState<string | null>(null);
  /** Whether this conversation has an email on it. Nothing is sent until it does. */
  const [hasEmail, setHasEmail] = useState(false);
  const [attachments, setAttachments] = useState(false);
  const [loading, setLoading] = useState(true);
  const [sending, setSending] = useState(false);
  const [unavailable, setUnavailable] = useState(false);
  const topic = useSyncExternalStore(subscribeTopic, getTopic, getTopicServer);

  const sinceRef = useRef<string | null>(null);
  const openRef = useRef(open);
  useEffect(() => {
    openRef.current = open;
  }, [open]);

  const merge = useCallback((incoming: readonly ChatMessage[]) => {
    if (incoming.length === 0) return;
    setMessages((prev) => {
      const byId = new Map(prev.map((m) => [m.id, m]));
      for (const m of incoming) byId.set(m.id, { ...byId.get(m.id), ...m });
      // Drop an optimistic copy once the server has echoed the real one.
      const echoed = new Set(incoming.filter((m) => !m.pending).map((m) => `${m.sender}:${m.body}`));
      return [...byId.values()]
        .filter((m) => !(m.pending && echoed.has(`${m.sender}:${m.body}`)))
        // A message the team removed disappears for the customer.
        .filter((m) => !m.deleted)
        .sort((a, b) => a.createdAt.localeCompare(b.createdAt));
    });
  }, []);

  const poll = useCallback(async () => {
    try {
      const qs = new URLSearchParams();
      if (sinceRef.current) qs.set("since", sinceRef.current);
      // Only an on-screen panel may mark the team's replies as read.
      if (openRef.current) qs.set("open", "1");
      const response = await fetch(`/api/chat/poll?${qs.toString()}`, { cache: "no-store" });
      const data = (await response.json().catch(() => null)) as PollResponse | null;
      if (response.status === 503 && data?.unavailable) {
        setUnavailable(true);
        return;
      }
      if (!response.ok || !data) return;
      setUnavailable(false);

      const fresh = data.messages ?? [];
      if (fresh.length > 0) {
        merge(fresh);
        sinceRef.current = fresh[fresh.length - 1]!.createdAt;
      }
      if (data.changes?.length) merge(data.changes);
      if (data.receipts?.length) {
        const delivered = new Set(data.receipts);
        setMessages((prev) => {
          let changed = false;
          const next = prev.map((m) => {
            if (delivered.has(m.id) && m.receipt !== "delivered") {
              changed = true;
              return { ...m, receipt: "delivered" as const };
            }
            return m;
          });
          return changed ? next : prev;
        });
      }
      setPublicId(data.publicId ?? null);
      setTopic(data.topic);
      setAttachments(Boolean(data.attachments));
      if (data.hasEmail) setHasEmail(true);
      if (data.publicId) markHasThread();
      // An open chat has read everything on screen.
      if (openRef.current) setUnread(0);
    } catch {
      // Offline or transient: the next ping or return retries.
    } finally {
      setLoading(false);
    }
  }, [merge]);

  // One fetch each time the panel opens.
  useEffect(() => {
    if (open) void poll();
  }, [open, poll]);

  // Then only on a ping, a return, or (stream down) the slow fallback.
  useLiveSync({ topic, enabled: open, fallbackMs: FALLBACK_MS, onSync: poll });

  const send = useCallback(
    async (body: string, extra?: { email?: string }) => {
      const text = body.trim();
      if (!text) return false;
      const optimistic: ChatMessage = {
        id: `pending-${Date.now()}`,
        sender: "CUSTOMER",
        body: text,
        createdAt: new Date().toISOString(),
        receipt: "sent",
        attachment: null,
        edited: false,
        deleted: false,
        pending: true,
      };
      setMessages((prev) => [...prev.filter((m) => !(m.failed && m.body === text)), optimistic]);
      setSending(true);
      try {
        const response = await fetch("/api/chat/send", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ body: text, email: extra?.email }),
        });
        const data = (await response.json().catch(() => null)) as
          | { ok: true; message: ChatMessage; publicId: string | null; hasEmail?: boolean }
          | { ok: false; error: string; needsEmail?: boolean; unavailable?: boolean }
          | null;
        if (data && !data.ok && data.needsEmail) {
          // Nothing was sent: take the line back and let the panel ask for the email.
          setMessages((prev) => prev.filter((m) => m.id !== optimistic.id));
          setHasEmail(false);
          return false;
        }
        if (data && !data.ok && data.unavailable) setUnavailable(true);
        if (!response.ok || !data || !data.ok) throw new Error("send failed");
        if (data.hasEmail) setHasEmail(true);
        setMessages((prev) => prev.map((m) => (m.id === optimistic.id ? data.message : m)));
        if (data.publicId) {
          setPublicId(data.publicId);
          markHasThread();
        }
        // Pull in the acknowledgement posted in the same request, and learn the
        // new conversation's topic. Not moving the watermark first keeps it.
        void poll();
        return true;
      } catch {
        // Keep the text, flagged. Losing what someone typed is the worst thing a chat can do.
        setMessages((prev) =>
          prev.map((m) => (m.id === optimistic.id ? { ...m, pending: false, failed: true } : m)),
        );
        return false;
      } finally {
        setSending(false);
      }
    },
    [poll],
  );

  const sendFile = useCallback(
    async (original: File, caption: string, email?: string): Promise<string | null> => {
      const file = await shrinkPhoto(original);
      const preview = URL.createObjectURL(file);
      const optimistic: ChatMessage = {
        id: `pending-${Date.now()}`,
        sender: "CUSTOMER",
        body: caption.trim(),
        createdAt: new Date().toISOString(),
        receipt: "sent",
        attachment: { type: file.type || "image/jpeg", name: file.name },
        edited: false,
        deleted: false,
        pending: true,
        localPreview: preview,
      };
      setMessages((prev) => [...prev, optimistic]);
      setSending(true);
      try {
        const form = new FormData();
        form.append("file", file);
        if (caption.trim()) form.append("body", caption.trim());
        if (email) form.append("email", email);
        const response = await fetch("/api/chat/upload", { method: "POST", body: form });
        const data = (await response.json().catch(() => null)) as
          | { ok: true; message: ChatMessage; publicId?: string | null }
          | { ok: false; error: string; needsEmail?: boolean }
          | null;
        if (!response.ok || !data || !data.ok) {
          setMessages((prev) => prev.filter((m) => m.id !== optimistic.id));
          if (data && !data.ok && data.needsEmail) setHasEmail(false);
          return data && !data.ok
            ? data.error
            : response.status === 413
              ? "That photo is too large to send."
              : "That photo did not send. Please try again.";
        }
        setMessages((prev) => prev.map((m) => (m.id === optimistic.id ? data.message : m)));
        setHasEmail(true);
        if (data.publicId) {
          setPublicId(data.publicId);
          markHasThread();
        }
        void poll();
        return null;
      } catch {
        setMessages((prev) => prev.filter((m) => m.id !== optimistic.id));
        return "That photo did not send. Please try again.";
      } finally {
        URL.revokeObjectURL(preview);
        setSending(false);
      }
    },
    [poll],
  );

  return { messages, loading, sending, send, sendFile, publicId, hasEmail, attachments, unavailable };
}
