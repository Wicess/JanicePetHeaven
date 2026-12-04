"use client";

import { useCallback, useEffect, useId, useLayoutEffect, useRef, useState } from "react";
import { useSearchParams } from "next/navigation";
import Link from "next/link";
import { useViewportHeight } from "@/components/chat/use-viewport-height";
import {
  ArrowLeft,
  Ban,
  Check,
  CheckCheck,
  ImagePlus,
  Inbox,
  Mail,
  MessageCircle,
  Pencil,
  RotateCcw,
  Search,
  SendHorizontal,
  Trash2,
  UserRound,
  X,
} from "lucide-react";
import { AttachmentViewer, type ViewerItem } from "@/components/chat/attachment-viewer";
import { shrinkPhoto } from "@/components/chat/shrink-photo";
import { useLiveSync } from "@/components/chat/use-live-sync";
import { cn, formatCurrency } from "@/lib/utils";

/**
 * The live-chat inbox (ported from Splash Republic's admin chat-inbox, slimmed
 * to what this kennel needs): conversation list with unread counts and search,
 * the conversation with both ticks, replies and photos, edit/remove of the
 * team's own messages, close/reopen, block, delete, and the customer's leads
 * and orders by the email they gave.
 *
 * Live without polling: the list and the open conversation refresh when the
 * silent staff topic is pinged (a customer wrote or read a reply), when the
 * operator comes back to the tab, and — only while the ntfy stream is down —
 * every 20s while someone is at the keyboard. An inbox left open all day on a
 * second monitor costs the database nothing between messages.
 *
 * Phone: the list, then the conversation full-screen with a back button.
 */

type Filter = "open" | "closed" | "all";

interface ThreadRow {
  id: string;
  publicId: string | null;
  displayName: string;
  email: string | null;
  isOpen: boolean;
  lastMessageAt: string;
  lastMessageText: string | null;
  lastSender: string | null;
  unread: number;
}

interface AdminMessage {
  id: string;
  sender: "CUSTOMER" | "ADMIN" | "SYSTEM";
  body: string;
  createdAt: string;
  attachment: { type: string; name: string } | null;
  edited: boolean;
  deleted: boolean;
  authorName: string | null;
  deliveredAt: string | null;
  readAt: string | null;
  pending?: boolean;
  failed?: boolean;
  localPreview?: string;
}

interface Profile {
  id: string;
  publicId: string | null;
  displayName: string;
  email: string | null;
  isOpen: boolean;
  firstSeen: string;
  customerLastSeenAt: string | null;
  hasIp: boolean;
  blocked: boolean;
  customer?: CustomerDetails | null;
  enquiries?: { id: string; pet: string; handled: boolean; createdAt: string }[];
  orders?: { number: string; status: string; totalCents: number; createdAt: string }[];
}

interface CustomerDetails {
  name: string | null;
  email: string | null;
  phone: string | null;
  city: string | null;
  state: string | null;
  country: string | null;
  hasOrder: boolean;
}

const FALLBACK_MS = 20_000;

function relative(iso: string): string {
  const diff = Date.now() - Date.parse(iso);
  const min = Math.round(diff / 60_000);
  if (min < 1) return "now";
  if (min < 60) return `${min}m`;
  const h = Math.round(min / 60);
  if (h < 24) return `${h}h`;
  const d = Math.round(h / 24);
  if (d < 7) return `${d}d`;
  return new Date(iso).toLocaleDateString("en-US", { month: "short", day: "numeric" });
}

/** "City, State" (or whichever is known); country only when it is not the US. */
function locationLine(c: CustomerDetails | null | undefined): string | null {
  if (!c) return null;
  const place = [c.city, c.state].filter(Boolean).join(", ");
  const parts = [place];
  if (c.country && !/^(US|USA|United States)$/i.test(c.country)) parts.push(c.country);
  const line = parts.filter(Boolean).join(" · ");
  return line || null;
}

function stamp(iso: string): string {
  return new Date(iso).toLocaleString("en-US", {
    month: "short",
    day: "numeric",
    hour: "numeric",
    minute: "2-digit",
  });
}

export function ChatInbox() {
  const params = useSearchParams();
  // Publishes the space the phone keyboard leaves (--app-vh) for .admin-chat-app.
  useViewportHeight();
  const [threads, setThreads] = useState<ThreadRow[]>([]);
  const [totalUnread, setTotalUnread] = useState(0);
  const [topic, setTopic] = useState<string | null>(null);
  const [filter, setFilter] = useState<Filter>("open");
  const [search, setSearch] = useState("");
  const [query, setQuery] = useState("");
  const [listLoading, setListLoading] = useState(true);
  const [unavailable, setUnavailable] = useState(false);
  const [selectedId, setSelectedId] = useState<string | null>(params.get("thread"));
  const [messages, setMessages] = useState<AdminMessage[]>([]);
  const [profile, setProfile] = useState<Profile | null>(null);
  const [threadLoading, setThreadLoading] = useState(false);
  const [draft, setDraft] = useState("");
  const [editingId, setEditingId] = useState<string | null>(null);
  const [sending, setSending] = useState(false);
  const [notice, setNotice] = useState<string | null>(null);
  const [showCustomer, setShowCustomer] = useState(false);
  const [viewing, setViewing] = useState<ViewerItem | null>(null);
  const closeViewer = useCallback(() => setViewing(null), []);

  const selectedRef = useRef(selectedId);
  const sinceRef = useRef<string | null>(null);
  const listRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLTextAreaElement>(null);
  const fileRef = useRef<HTMLInputElement>(null);
  const searchId = useId();

  useEffect(() => {
    selectedRef.current = selectedId;
  }, [selectedId]);

  useEffect(() => {
    if (!notice) return;
    const timer = window.setTimeout(() => setNotice(null), 6000);
    return () => window.clearTimeout(timer);
  }, [notice]);

  // Search is debounced and needs two characters: it is the inbox's most
  // expensive query.
  useEffect(() => {
    const term = search.trim();
    const timer = window.setTimeout(() => setQuery(term.length >= 2 ? term : ""), 300);
    return () => window.clearTimeout(timer);
  }, [search]);

  const loadThreads = useCallback(async () => {
    try {
      const qs = new URLSearchParams({ filter });
      if (query) qs.set("q", query);
      const res = await fetch(`/api/admin/chat/threads?${qs.toString()}`, { cache: "no-store" });
      if (res.status === 503) {
        setUnavailable(true);
        return;
      }
      if (!res.ok) return;
      const data = (await res.json()) as { threads: ThreadRow[]; totalUnread: number; topic: string | null };
      setUnavailable(false);
      setThreads(
        data.threads.map((t) => (t.id === selectedRef.current ? { ...t, unread: 0 } : t)),
      );
      setTotalUnread(data.totalUnread);
      setTopic(data.topic);
    } catch {
      // Offline: the next ping or return catches up.
    } finally {
      setListLoading(false);
    }
  }, [filter, query]);

  const loadThread = useCallback(async (id: string, incremental: boolean) => {
    const since = incremental ? sinceRef.current : null;
    if (!incremental) setThreadLoading(true);
    try {
      const res = await fetch(`/api/admin/chat/${id}${since ? `?since=${encodeURIComponent(since)}` : ""}`, {
        cache: "no-store",
      });
      if (selectedRef.current !== id) return;
      if (res.status === 404) {
        setNotice("That conversation no longer exists.");
        setSelectedId(null);
        return;
      }
      if (!res.ok) return;
      const data = (await res.json()) as {
        messages: AdminMessage[];
        receipts: {
          id: string;
          body: string;
          deliveredAt: string | null;
          readAt: string | null;
          edited: boolean;
          deleted: boolean;
        }[];
        profile: Profile;
      };
      if (selectedRef.current !== id) return;
      setProfile((prev) => (incremental && prev ? { ...prev, ...data.profile } : data.profile));
      setMessages((prev) => {
        const base = incremental ? prev : [];
        const byId = new Map(base.map((m) => [m.id, m]));
        for (const m of data.messages) byId.set(m.id, m);
        for (const r of data.receipts) {
          const held = byId.get(r.id);
          if (held) byId.set(r.id, { ...held, ...r });
        }
        return [...byId.values()].sort((a, b) => a.createdAt.localeCompare(b.createdAt));
      });
      const last = data.messages[data.messages.length - 1];
      if (last) sinceRef.current = last.createdAt;
      // Opening it read it: the badge for this row goes to zero.
      setThreads((rows) => rows.map((t) => (t.id === id ? { ...t, unread: 0 } : t)));
    } catch {
      // Retried on the next ping or return.
    } finally {
      if (!incremental) setThreadLoading(false);
    }
  }, []);

  // The list: on open and whenever the filter or search changes.
  useEffect(() => {
    void loadThreads();
  }, [loadThreads]);

  // The open conversation: fresh load on selection.
  useEffect(() => {
    sinceRef.current = null;
    setMessages([]);
    setProfile(null);
    setEditingId(null);
    setShowCustomer(false);
    setDraft("");
    const url = new URL(window.location.href);
    if (selectedId) url.searchParams.set("thread", selectedId);
    else url.searchParams.delete("thread");
    window.history.replaceState(window.history.state, "", url.toString());
    if (selectedId) void loadThread(selectedId, false);
  }, [selectedId, loadThread]);

  // Live: a ping, a return to the tab, or (stream down) the slow fallback.
  const sync = useCallback(async () => {
    const id = selectedRef.current;
    await Promise.all([loadThreads(), id ? loadThread(id, true) : null]);
  }, [loadThreads, loadThread]);
  useLiveSync({ topic, enabled: !unavailable, fallbackMs: FALLBACK_MS, onSync: sync });

  // Keep the newest message in view.
  useLayoutEffect(() => {
    const list = listRef.current;
    if (list) list.scrollTop = list.scrollHeight;
  }, [messages.length, selectedId]);

  const act = useCallback(
    async (body: Record<string, unknown>, okNotice?: string) => {
      if (!selectedId) return false;
      const res = await fetch(`/api/admin/chat/${selectedId}`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(body),
      });
      const data = (await res.json().catch(() => null)) as { ok?: boolean; error?: string; message?: AdminMessage } | null;
      if (!res.ok || !data?.ok) {
        setNotice(res.status === 403 ? "Your account cannot do that." : (data?.error ?? "That did not work."));
        return false;
      }
      if (okNotice) setNotice(okNotice);
      return data;
    },
    [selectedId],
  );

  async function submit(event?: React.FormEvent) {
    event?.preventDefault();
    const text = draft.trim();
    if (!text || !selectedId || sending) return;
    setSending(true);
    try {
      if (editingId) {
        const result = await act({ action: "edit", messageId: editingId, body: text });
        if (result && result.message) {
          const updated = result.message;
          setMessages((prev) => prev.map((m) => (m.id === updated.id ? updated : m)));
          setEditingId(null);
          setDraft("");
        }
        return;
      }
      const optimistic: AdminMessage = {
        id: `pending-${Date.now()}`,
        sender: "ADMIN",
        body: text,
        createdAt: new Date().toISOString(),
        attachment: null,
        edited: false,
        deleted: false,
        authorName: null,
        deliveredAt: null,
        readAt: null,
        pending: true,
      };
      setMessages((prev) => [...prev, optimistic]);
      setDraft("");
      const result = await act({ action: "reply", body: text });
      if (result && result.message) {
        const real = result.message;
        setMessages((prev) => prev.map((m) => (m.id === optimistic.id ? real : m)));
        sinceRef.current = real.createdAt;
        void loadThreads();
      } else {
        setMessages((prev) => prev.map((m) => (m.id === optimistic.id ? { ...m, pending: false, failed: true } : m)));
        setDraft(text);
      }
    } finally {
      setSending(false);
    }
  }

  async function sendPhoto(original: File | undefined) {
    if (fileRef.current) fileRef.current.value = "";
    if (!original || !selectedId) return;
    setSending(true);
    const file = await shrinkPhoto(original);
    const preview = URL.createObjectURL(file);
    const optimistic: AdminMessage = {
      id: `pending-${Date.now()}`,
      sender: "ADMIN",
      body: draft.trim(),
      createdAt: new Date().toISOString(),
      attachment: { type: file.type, name: file.name },
      edited: false,
      deleted: false,
      authorName: null,
      deliveredAt: null,
      readAt: null,
      pending: true,
      localPreview: preview,
    };
    setMessages((prev) => [...prev, optimistic]);
    try {
      const form = new FormData();
      form.append("file", file);
      if (draft.trim()) form.append("body", draft.trim());
      const res = await fetch(`/api/admin/chat/${selectedId}/upload`, { method: "POST", body: form });
      const data = (await res.json().catch(() => null)) as { ok?: boolean; error?: string; message?: AdminMessage } | null;
      if (!res.ok || !data?.ok || !data.message) {
        setMessages((prev) => prev.filter((m) => m.id !== optimistic.id));
        setNotice(data?.error ?? "That photo did not send.");
        return;
      }
      const real = data.message;
      setMessages((prev) => prev.map((m) => (m.id === optimistic.id ? real : m)));
      sinceRef.current = real.createdAt;
      setDraft("");
      void loadThreads();
    } finally {
      URL.revokeObjectURL(preview);
      setSending(false);
    }
  }

  async function removeMessage(id: string) {
    if (!window.confirm("Remove this message from the conversation? The customer will no longer see it.")) return;
    const result = await act({ action: "delete", messageId: id });
    if (result) setMessages((prev) => prev.map((m) => (m.id === id ? { ...m, deleted: true, body: "", attachment: null } : m)));
  }

  async function emailMessage(id: string) {
    const to = profile?.email;
    if (!to) {
      setNotice("Add an email to this conversation first.");
      return;
    }
    const result = await act({ action: "email-message", messageId: id });
    if (result) setNotice(`Emailed to ${to}`);
  }

  async function toggleOpen() {
    if (!profile) return;
    const result = await act({ action: profile.isOpen ? "close" : "reopen" }, profile.isOpen ? "Conversation closed." : "Conversation reopened.");
    if (result) {
      setProfile({ ...profile, isOpen: !profile.isOpen });
      void loadThreads();
    }
  }

  async function toggleBlock() {
    if (!profile) return;
    if (!profile.blocked && !window.confirm("Block this visitor's IP from the chat? This also closes the conversation.")) return;
    const result = await act({ action: profile.blocked ? "unblock" : "block" }, profile.blocked ? "Unblocked." : "Blocked and closed.");
    if (result) {
      setProfile({ ...profile, blocked: !profile.blocked, isOpen: profile.blocked ? profile.isOpen : false });
      void loadThreads();
    }
  }

  async function deleteThread() {
    if (!selectedId) return;
    if (!window.confirm("Delete this whole conversation? The transcript is kept in the activity log.")) return;
    const res = await fetch(`/api/admin/chat/${selectedId}`, { method: "DELETE" });
    if (!res.ok) {
      setNotice(res.status === 403 ? "Only an admin can delete a conversation." : "That did not work.");
      return;
    }
    setNotice("Conversation deleted.");
    setSelectedId(null);
    void loadThreads();
  }

  const selected = threads.find((t) => t.id === selectedId) ?? null;
  const title = profile?.displayName ?? selected?.displayName ?? "Conversation";

  if (unavailable) {
    return (
      <div className="container py-10 md:py-14">
        <h1 className="font-display text-4xl tracking-tight md:text-5xl">Messages</h1>
        <div className="mt-8 rounded-3xl border border-dashed border-ink/15 bg-cream-50 p-10 text-center">
          <MessageCircle className="mx-auto h-6 w-6 text-ink-muted" aria-hidden />
          <p className="mt-4 font-display text-2xl tracking-tight">The chat is not set up yet.</p>
          <p className="mx-auto mt-2 max-w-md text-sm text-ink-muted">
            Its tables have not been created in the database. Run{" "}
            <code className="rounded bg-cream-200 px-1.5 py-0.5 text-xs">prisma/sql/chat-tables.sql</code> once, then
            reload this page.
          </p>
        </div>
      </div>
    );
  }

  return (
    // Phones: a full-screen layer over the admin bar, sized to the space above
    // the keyboard (globals.css), so the conversation scrolls while typing.
    <div className="admin-chat-app flex min-h-0 w-full overflow-hidden lg:h-dvh">
      {/* ── The list ───────────────────────────────────────────────────── */}
      <section
        aria-label="Conversations"
        className={cn(
          "flex min-h-0 w-full flex-col border-r border-ink/10 bg-cream-50 md:w-[340px] md:shrink-0",
          selectedId ? "hidden md:flex" : "flex",
        )}
      >
        <header className="shrink-0 border-b border-ink/10 px-4 pb-3 pt-5">
          <div className="flex items-center justify-between gap-3">
            <div className="flex min-w-0 items-center gap-1.5">
              <Link
                href="/admin"
                aria-label="Back to admin"
                className="-ml-2 grid size-9 flex-none place-items-center rounded-full text-ink-muted hover:bg-ink/5 hover:text-ink lg:hidden"
              >
                <ArrowLeft className="size-5" />
              </Link>
              <h1 className="font-display text-3xl tracking-tight">Messages</h1>
            </div>
            <p className="text-xs text-ink-muted" aria-live="polite">
              {totalUnread > 0 ? `${totalUnread} unread` : "All read"}
            </p>
          </div>
          <label htmlFor={searchId} className="sr-only">
            Search conversations
          </label>
          <div className="relative mt-3">
            <Search className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-ink-muted" aria-hidden />
            <input
              id={searchId}
              type="search"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Name, email, JP-… or words"
              className="h-10 w-full rounded-full border border-ink/15 bg-white pl-9 pr-3 text-[16px] md:text-sm"
            />
          </div>
          <div role="tablist" aria-label="Filter" className="mt-3 flex gap-1">
            {(["open", "closed", "all"] as const).map((f) => (
              <button
                key={f}
                type="button"
                role="tab"
                aria-selected={filter === f}
                onClick={() => setFilter(f)}
                className={cn(
                  "h-8 rounded-full px-3 text-xs font-semibold capitalize transition",
                  filter === f ? "bg-ink text-cream-50" : "text-ink-muted hover:bg-ink/5",
                )}
              >
                {f}
              </button>
            ))}
          </div>
        </header>

        <ul className="min-h-0 flex-1 overflow-y-auto">
          {listLoading && threads.length === 0 ? (
            Array.from({ length: 6 }).map((_, i) => (
              <li key={i} className="border-b border-ink/5 px-4 py-3.5" aria-hidden>
                <div className="h-4 w-32 animate-pulse rounded bg-cream-200" />
                <div className="mt-2 h-3 w-48 animate-pulse rounded bg-cream-200" />
              </li>
            ))
          ) : threads.length === 0 ? (
            <li className="px-6 py-14 text-center">
              <Inbox className="mx-auto h-6 w-6 text-ink-muted" aria-hidden />
              <p className="mt-3 font-display text-xl tracking-tight">{query ? "Nothing matches." : "No conversations yet."}</p>
              <p className="mt-1 text-sm text-ink-muted">
                {query ? "Try another name or word." : "They arrive from the chat button on every public page."}
              </p>
            </li>
          ) : (
            threads.map((t) => {
              const active = t.id === selectedId;
              return (
                <li key={t.id}>
                  <button
                    type="button"
                    onClick={() => setSelectedId(t.id)}
                    aria-current={active ? "true" : undefined}
                    className={cn(
                      "flex w-full items-start gap-3 border-b border-ink/5 px-4 py-3.5 text-left transition",
                      active ? "bg-teal-soft" : "hover:bg-cream-100",
                    )}
                  >
                    <span
                      aria-hidden
                      className="grid size-9 shrink-0 place-items-center rounded-full bg-cream-200 font-display text-sm text-ink-soft"
                    >
                      {t.displayName.slice(0, 1).toUpperCase()}
                    </span>
                    <span className="min-w-0 flex-1">
                      <span className="flex items-baseline gap-2">
                        <span className={cn("truncate text-sm", t.unread > 0 ? "font-semibold text-ink" : "font-medium text-ink-soft")}>
                          {t.displayName}
                        </span>
                        <span className="ml-auto shrink-0 text-[11px] tabular-nums text-ink-muted">{relative(t.lastMessageAt)}</span>
                      </span>
                      <span className="mt-0.5 flex items-center gap-2">
                        <span className={cn("truncate text-[13px]", t.unread > 0 ? "text-ink" : "text-ink-muted")}>
                          {t.lastSender === "ADMIN" ? "You: " : ""}
                          {t.lastMessageText || "…"}
                        </span>
                        {t.unread > 0 ? (
                          <span className="ml-auto inline-flex min-w-5 shrink-0 items-center justify-center rounded-full bg-terracotta px-1.5 text-[11px] font-bold leading-5 text-cream-50 tabular-nums">
                            {t.unread}
                            <span className="sr-only"> unread</span>
                          </span>
                        ) : null}
                      </span>
                      <span className="mt-0.5 block text-[11px] text-ink-muted">
                        {t.publicId}
                        {!t.isOpen ? " · closed" : ""}
                      </span>
                    </span>
                  </button>
                </li>
              );
            })
          )}
        </ul>
      </section>

      {/* ── The conversation ───────────────────────────────────────────── */}
      <section
        aria-label={selectedId ? `Conversation with ${title}` : "Conversation"}
        className={cn("min-h-0 min-w-0 flex-1 flex-col bg-cream-100", selectedId ? "flex" : "hidden md:flex")}
      >
        {!selectedId ? (
          <div className="flex flex-1 flex-col items-center justify-center px-6 text-center">
            <MessageCircle className="h-7 w-7 text-ink-muted" aria-hidden />
            <p className="mt-3 font-display text-2xl tracking-tight">Pick a conversation</p>
            <p className="mt-1 max-w-sm text-sm text-ink-muted">
              New messages ring the team&apos;s phones through ntfy and appear here the moment they arrive.
            </p>
          </div>
        ) : (
          <>
            <header className="flex min-w-0 shrink-0 items-center gap-1 border-b border-ink/10 bg-cream-50 px-2 py-2 md:gap-2 md:px-4">
              <button
                type="button"
                onClick={() => setSelectedId(null)}
                aria-label="Back to conversations"
                className="grid size-11 place-items-center rounded-full text-ink-soft hover:bg-ink/5 md:hidden"
              >
                <ArrowLeft className="size-5" aria-hidden />
              </button>
              <div className="min-w-0 flex-1">
                <h2 className="truncate font-display text-lg tracking-tight">{title}</h2>
                <p className="truncate text-xs text-ink-muted">
                  {profile?.publicId ?? selected?.publicId}
                  {profile?.customerLastSeenAt ? ` · last seen ${relative(profile.customerLastSeenAt)} ago` : ""}
                  {profile && !profile.isOpen ? " · closed" : ""}
                  {profile?.blocked ? " · blocked" : ""}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setShowCustomer((v) => !v)}
                disabled={!profile}
                aria-pressed={showCustomer}
                aria-label={showCustomer ? "Hide customer details" : "Show customer details"}
                title="Customer details"
                className={cn(
                  "grid size-10 place-items-center rounded-full hover:bg-ink/5 disabled:opacity-40",
                  showCustomer ? "bg-ink/5 text-ink" : "text-ink-soft",
                )}
              >
                <UserRound className="size-[18px]" aria-hidden />
              </button>
              <button
                type="button"
                onClick={() => void toggleOpen()}
                disabled={!profile}
                aria-label={profile?.isOpen === false ? "Reopen conversation" : "Close conversation"}
                title={profile?.isOpen === false ? "Reopen" : "Close"}
                className="grid size-10 place-items-center rounded-full text-ink-soft hover:bg-ink/5 disabled:opacity-40"
              >
                {profile?.isOpen === false ? <RotateCcw className="size-[18px]" aria-hidden /> : <Check className="size-[18px]" aria-hidden />}
              </button>
              <button
                type="button"
                onClick={() => void toggleBlock()}
                disabled={!profile?.hasIp}
                aria-label={profile?.blocked ? "Unblock visitor" : "Block visitor"}
                title={profile?.blocked ? "Unblock" : "Block"}
                className={cn(
                  "grid size-10 place-items-center rounded-full hover:bg-ink/5 disabled:opacity-40",
                  profile?.blocked ? "text-terracotta-dark" : "text-ink-soft",
                )}
              >
                <Ban className="size-[18px]" aria-hidden />
              </button>
              <button
                type="button"
                onClick={() => void deleteThread()}
                aria-label="Delete conversation"
                title="Delete"
                className="grid size-10 place-items-center rounded-full text-ink-soft hover:bg-red-50 hover:text-red-700"
              >
                <Trash2 className="size-[18px]" aria-hidden />
              </button>
            </header>

            {profile && showCustomer ? (
              <div className="shrink-0 border-b border-ink/10 bg-cream-50 px-4 py-3 text-sm">
                <p className="pb-2 text-xs font-semibold uppercase tracking-[0.14em] text-ink-muted">Customer details</p>
                <dl className="grid grid-cols-[auto,1fr] gap-x-4 gap-y-1.5 text-[13px]">
                  {profile.customer?.name ? (
                    <>
                      <dt className="text-ink-muted">Name</dt>
                      <dd className="truncate font-medium">{profile.customer.name}</dd>
                    </>
                  ) : null}
                  <dt className="text-ink-muted">Email</dt>
                  <dd className="truncate">
                    {profile.email ? (
                      <a className="text-teal underline underline-offset-4" href={`mailto:${profile.email}`}>
                        {profile.email}
                      </a>
                    ) : (
                      "Not given"
                    )}
                  </dd>
                  <dt className="text-ink-muted">Phone</dt>
                  <dd className="truncate">
                    {profile.customer?.hasOrder ? (
                      profile.customer.phone ? (
                        <a className="text-teal underline underline-offset-4" href={`tel:${profile.customer.phone}`}>
                          {profile.customer.phone}
                        </a>
                      ) : (
                        <span className="text-ink-muted">Not on file</span>
                      )
                    ) : (
                      <span className="text-ink-muted">Appears once they place an order</span>
                    )}
                  </dd>
                  <dt className="text-ink-muted">Location</dt>
                  <dd className="truncate">{locationLine(profile.customer) ?? <span className="text-ink-muted">Unknown</span>}</dd>
                  <dt className="text-ink-muted">First message</dt>
                  <dd>{stamp(profile.firstSeen)}</dd>
                  {profile.enquiries?.length ? (
                    <>
                      <dt className="text-ink-muted">Leads</dt>
                      <dd>
                        <ul className="space-y-0.5">
                          {profile.enquiries.map((e) => (
                            <li key={e.id}>
                              <a href="/admin/enquiries" className="text-teal underline underline-offset-4">
                                {e.pet}
                              </a>{" "}
                              <span className="text-ink-muted">
                                · {stamp(e.createdAt)}
                                {e.handled ? " · followed up" : ""}
                              </span>
                            </li>
                          ))}
                        </ul>
                      </dd>
                    </>
                  ) : null}
                  {profile.orders?.length ? (
                    <>
                      <dt className="text-ink-muted">Orders</dt>
                      <dd>
                        <ul className="space-y-0.5">
                          {profile.orders.map((o) => (
                            <li key={o.number}>
                              {o.number} · {formatCurrency(o.totalCents)} · {o.status.toLowerCase().replace(/_/g, " ")}
                            </li>
                          ))}
                        </ul>
                      </dd>
                    </>
                  ) : null}
                </dl>
              </div>
            ) : null}

            {notice ? (
              <p role="status" className="shrink-0 border-b border-ink/10 bg-teal-soft px-4 py-2 text-xs text-teal-dark">
                {notice}
              </p>
            ) : null}

            <div className="relative flex min-h-0 flex-1 flex-col">
            <div aria-hidden className="chat-backdrop" />
            <div ref={listRef} className="chat-scroll relative min-h-0 flex-1 space-y-2 overflow-y-auto overflow-x-hidden overscroll-contain px-3 py-4 md:px-6">
              {threadLoading && messages.length === 0 ? (
                <p className="py-10 text-center text-sm text-ink-muted">Loading…</p>
              ) : (
                messages.map((m) => (
                  <AdminBubble
                    key={m.id}
                    m={m}
                    threadId={selectedId}
                    onOpen={setViewing}
                    onEdit={(msg) => {
                      setEditingId(msg.id);
                      setDraft(msg.body);
                      inputRef.current?.focus();
                    }}
                    onRemove={(id) => void removeMessage(id)}
                    onEmail={(id) => void emailMessage(id)}
                    canEmail={Boolean(profile?.email)}
                  />
                ))
              )}
            </div>
            </div>

            <form onSubmit={submit} className="min-w-0 shrink-0 border-t border-ink/10 bg-cream-50 px-3 pb-[calc(0.6rem+env(safe-area-inset-bottom))] pt-2.5 md:px-6">
              {editingId ? (
                <p className="mb-2 flex items-center gap-2 px-1 text-xs text-ink-muted">
                  <Pencil className="size-3" aria-hidden /> Editing your message
                  <button
                    type="button"
                    onClick={() => {
                      setEditingId(null);
                      setDraft("");
                    }}
                    className="ml-auto inline-flex items-center gap-1 font-medium text-ink-soft hover:text-ink"
                  >
                    <X className="size-3" aria-hidden /> Cancel
                  </button>
                </p>
              ) : null}
              <div className="flex min-w-0 items-end gap-1.5 rounded-[24px] bg-cream-200/70 p-1.5 ring-teal/40 focus-within:ring-2">
                <input
                  ref={fileRef}
                  type="file"
                  accept="image/*"
                  className="sr-only"
                  tabIndex={-1}
                  aria-hidden
                  onChange={(e) => void sendPhoto(e.target.files?.[0])}
                />
                {!editingId ? (
                  <button
                    type="button"
                    onClick={() => fileRef.current?.click()}
                    disabled={sending}
                    aria-label="Send a photo"
                    className="grid size-11 shrink-0 place-items-center rounded-full bg-cream-50 text-ink-muted transition hover:text-ink disabled:opacity-40"
                  >
                    <ImagePlus className="size-[18px]" aria-hidden />
                  </button>
                ) : null}
                <textarea
                  ref={inputRef}
                  value={draft}
                  rows={1}
                  maxLength={4000}
                  onChange={(e) => {
                    setDraft(e.target.value);
                    const field = e.currentTarget;
                    field.style.height = "auto";
                    field.style.height = `${Math.min(field.scrollHeight, 160)}px`;
                  }}
                  onKeyDown={(e) => {
                    if (e.key === "Enter" && (e.metaKey || e.ctrlKey)) {
                      e.preventDefault();
                      void submit();
                    }
                  }}
                  placeholder={profile?.isOpen === false ? "Reply to reopen this conversation" : "Write a reply"}
                  aria-label="Reply"
                  className="max-h-40 min-h-11 min-w-0 flex-1 resize-none bg-transparent px-2 py-2.5 text-[16px] leading-snug text-ink placeholder:text-ink-muted/70 focus:shadow-none focus:outline-none focus-visible:shadow-none md:text-[15px]"
                />
                <button
                  type="submit"
                  disabled={!draft.trim() || sending}
                  aria-label={editingId ? "Save edit" : "Send reply"}
                  className="grid size-11 shrink-0 place-items-center rounded-full bg-terracotta text-cream-50 transition hover:bg-terracotta-dark active:scale-95 disabled:bg-terracotta/40"
                >
                  {editingId ? <Check className="size-[18px]" aria-hidden /> : <SendHorizontal className="size-[18px]" aria-hidden />}
                </button>
              </div>
              <p className="mt-2 hidden text-center text-[10.5px] text-ink-muted md:block">
                Ctrl/⌘ + Enter sends · the customer sees one tick, never “read”
              </p>
            </form>
          </>
        )}
      </section>
      <AttachmentViewer item={viewing} onClose={closeViewer} />
    </div>
  );
}

function AdminBubble({
  m,
  threadId,
  onOpen,
  onEdit,
  onRemove,
  onEmail,
  canEmail,
}: {
  m: AdminMessage;
  threadId: string;
  onOpen: (item: ViewerItem) => void;
  onEdit: (m: AdminMessage) => void;
  onRemove: (id: string) => void;
  onEmail: (id: string) => void;
  canEmail: boolean;
}) {
  if (m.sender === "SYSTEM") {
    return (
      <div className="flex justify-center px-2">
        <p className="max-w-[92%] whitespace-pre-wrap break-words rounded-2xl bg-cream-200/70 px-4 py-2.5 text-center text-[12px] leading-relaxed text-ink-muted">
          <span className="font-semibold uppercase tracking-[0.12em]">Auto</span> · {m.body}
        </p>
      </div>
    );
  }
  const team = m.sender === "ADMIN";
  if (m.deleted) {
    return (
      <div className={cn("flex", team ? "justify-end" : "justify-start")}>
        <p className="rounded-2xl border border-dashed border-ink/15 px-4 py-2 text-xs italic text-ink-muted">Message removed</p>
      </div>
    );
  }
  const src = m.localPreview ?? (m.pending ? undefined : `/api/admin/chat/${threadId}/attachment/${m.id}`);
  const canChange = team && !m.pending && !m.failed && !m.id.startsWith("pending-");

  return (
    <div className={cn("group flex", team ? "justify-end" : "justify-start")}>
      <div className={cn("flex max-w-[82%] flex-col gap-1 md:max-w-[70%]", team ? "items-end" : "items-start")}>
        <div
          className={cn(
            "overflow-hidden text-[15px] leading-relaxed",
            team
              ? "rounded-[20px] rounded-br-md bg-ink text-cream-50"
              : "rounded-[20px] rounded-bl-md border border-ink/10 bg-white text-ink",
            m.failed && "opacity-70",
          )}
        >
          {m.attachment && src ? (
            <button
              type="button"
              onClick={() =>
                onOpen({
                  src,
                  name: m.attachment!.name,
                  ...(m.pending ? {} : { downloadHref: `${src}?download=1` }),
                })
              }
              aria-label={`View photo ${m.attachment.name}`}
              className="block cursor-zoom-in"
            >
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={src} alt={m.attachment.name} className="block h-auto max-h-72 w-[min(280px,65vw)] object-cover object-top" />
            </button>
          ) : null}
          {m.body ? <p className="whitespace-pre-wrap break-words px-4 py-2.5">{m.body}</p> : null}
        </div>
        <span className={cn("flex flex-wrap items-center gap-x-1.5 gap-y-0.5 px-1.5 text-[11px] tabular-nums text-ink-muted", team ? "justify-end" : "justify-start")}>
          {m.failed ? (
            <span className="font-medium text-terracotta-dark">Not sent</span>
          ) : m.pending ? (
            "Sending…"
          ) : (
            <>
              {team && m.authorName ? <span>{m.authorName.split(/[\s@]/)[0]} ·</span> : null}
              {stamp(m.createdAt)}
              {m.edited ? <span className="italic">· edited</span> : null}
              {team ? (
                m.readAt ? (
                  <CheckCheck className="size-3.5 text-teal" aria-label="Read" />
                ) : m.deliveredAt ? (
                  <CheckCheck className="size-3.5" aria-label="Delivered" />
                ) : (
                  <Check className="size-3.5" aria-label="Sent" />
                )
              ) : null}
              {canChange ? (
                <span className="ml-1 flex gap-0.5 opacity-100 transition md:opacity-0 md:group-focus-within:opacity-100 md:group-hover:opacity-100">
                  {m.body ? (
                    <button
                      type="button"
                      onClick={() => onEmail(m.id)}
                      disabled={!canEmail}
                      aria-label="Send this message to the customer's email"
                      title={canEmail ? "Send to email" : "No email on this conversation"}
                      className="grid size-7 place-items-center rounded-full hover:bg-ink/5 disabled:opacity-40"
                    >
                      <Mail className="size-3" aria-hidden />
                    </button>
                  ) : null}
                  {m.body ? (
                    <button
                      type="button"
                      onClick={() => onEdit(m)}
                      aria-label="Edit message"
                      className="grid size-7 place-items-center rounded-full hover:bg-ink/5"
                    >
                      <Pencil className="size-3" aria-hidden />
                    </button>
                  ) : null}
                  <button
                    type="button"
                    onClick={() => onRemove(m.id)}
                    aria-label="Remove message"
                    className="grid size-7 place-items-center rounded-full hover:bg-ink/5"
                  >
                    <Trash2 className="size-3" aria-hidden />
                  </button>
                </span>
              ) : null}
            </>
          )}
        </span>
      </div>
    </div>
  );
}
