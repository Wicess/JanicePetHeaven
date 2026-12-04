"use client";

import { useCallback, useEffect, useId, useLayoutEffect, useRef, useState } from "react";
import { AlertCircle, Check, ImagePlus, Lock, SendHorizontal, Smile, X } from "lucide-react";
import { PawMark } from "@/components/brand/paw-mark";
import { KENNEL } from "@/lib/kennel";
import { cn } from "@/lib/utils";
import { AttachmentViewer, type ViewerItem } from "./attachment-viewer";
import { EmojiTray } from "./emoji-tray";
import { useChat, type ChatMessage } from "./use-chat";

/**
 * The conversation (ported from Splash Republic's chat-panel.tsx): tailed
 * bubbles, day separators, one tick on the customer's own messages, photos
 * inline, the quotable reference, and a failed message that stays on screen
 * with a retry instead of vanishing. Rebuilt on Janice Pet Heaven's palette — ink,
 * cream, teal and terracotta — and its display font.
 */

function timeLabel(iso: string): string {
  return new Date(iso).toLocaleTimeString("en-US", { hour: "numeric", minute: "2-digit" });
}

function dayLabel(iso: string): string {
  const date = new Date(iso);
  const today = new Date();
  const yesterday = new Date(today);
  yesterday.setDate(today.getDate() - 1);
  if (date.toDateString() === today.toDateString()) return "Today";
  if (date.toDateString() === yesterday.toDateString()) return "Yesterday";
  return date.toLocaleDateString("en-US", { weekday: "short", month: "short", day: "numeric" });
}

function Bubble({
  m,
  onRetry,
  onMedia,
  onOpen,
}: {
  m: ChatMessage;
  onRetry: (m: ChatMessage) => void;
  onMedia: () => void;
  onOpen: (item: ViewerItem) => void;
}) {
  if (m.sender === "SYSTEM") {
    return (
      <div className="flex justify-center px-2">
        <p className="max-w-[92%] whitespace-pre-wrap rounded-2xl bg-cream-200/70 px-4 py-3 text-center text-[13px] leading-relaxed text-ink-soft">
          {m.body}
        </p>
      </div>
    );
  }

  const mine = m.sender === "CUSTOMER";
  const src = m.localPreview ?? (m.pending ? undefined : `/api/chat/attachment/${m.id}`);

  return (
    <div className={cn("chat-bubble-in flex", mine ? "justify-end" : "justify-start")}>
      <div className={cn("flex max-w-[82%] flex-col gap-1", mine ? "items-end" : "items-start")}>
        <div
          className={cn(
            "overflow-hidden text-[15px] leading-relaxed",
            mine
              ? "rounded-[20px] rounded-br-md bg-teal text-cream-50 shadow-[0_8px_18px_-12px_rgba(18,75,87,0.9)]"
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
                  ...(m.pending ? {} : { downloadHref: `/api/chat/attachment/${m.id}?download=1` }),
                })
              }
              aria-label={`View photo ${m.attachment.name}`}
              className="block cursor-zoom-in"
            >
              {/* A private, cookie-checked route or a local blob — nothing for next/image to optimise. */}
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={src}
                alt={m.attachment.name}
                onLoad={onMedia}
                className="block h-auto max-h-72 w-[min(260px,62vw)] object-cover object-top"
              />
            </button>
          ) : null}
          {m.body ? <p className="whitespace-pre-wrap break-words px-4 py-2.5">{m.body}</p> : null}
        </div>

        <span className="flex items-center gap-1 px-1.5 text-[11px] tabular-nums text-ink-muted">
          {m.failed ? (
            <button
              type="button"
              onClick={() => onRetry(m)}
              className="inline-flex min-h-8 items-center gap-1 font-medium text-terracotta-dark"
            >
              <AlertCircle className="size-3" aria-hidden /> Not sent — tap to retry
            </button>
          ) : m.pending ? (
            "Sending…"
          ) : (
            <>
              {timeLabel(m.createdAt)}
              {m.edited ? <span className="italic">· edited</span> : null}
              {/* ONE tick, never two: the customer learns it arrived, never the
                  moment the team read it and had not yet replied. */}
              {mine && m.receipt === "delivered" ? (
                <Check className="size-3.5 text-teal" aria-label="Received" />
              ) : null}
            </>
          )}
        </span>
      </div>
    </div>
  );
}

/** Catches a typo before the server's own check; the server validates properly. */
const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export function ChatPanel({ open, onClose }: { open: boolean; onClose: () => void }) {
  const { messages, loading, sending, send, sendFile, publicId, hasEmail, attachments, unavailable } =
    useChat({ open });
  const [viewing, setViewing] = useState<ViewerItem | null>(null);
  const closeViewer = useCallback(() => setViewing(null), []);
  const [draft, setDraft] = useState("");
  const [email, setEmail] = useState("");
  const [emailError, setEmailError] = useState<string | null>(null);
  const [fileError, setFileError] = useState<string | null>(null);
  const [showEmoji, setShowEmoji] = useState(false);
  const listRef = useRef<HTMLDivElement>(null);
  const atBottomRef = useRef(true);
  const inputRef = useRef<HTMLTextAreaElement>(null);
  const emailRef = useRef<HTMLInputElement>(null);
  const fileRef = useRef<HTMLInputElement>(null);
  const titleId = useId();
  const emailId = useId();
  const footId = useId();

  const firstContact = messages.length === 0;
  // An email before the first message (Splash owner rule). Skipped when the
  // conversation has one, or this browser already gave the site one.
  const needsEmail = !loading && !hasEmail;
  const emailValid = EMAIL.test(email.trim());
  const blocked = needsEmail && !emailValid;

  // Grow the composer with its text, up to a few lines.
  useEffect(() => {
    const field = inputRef.current;
    if (!field) return;
    field.style.height = "auto";
    field.style.height = `${Math.min(field.scrollHeight, 128)}px`;
  }, [draft]);

  // Newest message in view, before paint.
  useLayoutEffect(() => {
    const list = listRef.current;
    if (list) list.scrollTop = list.scrollHeight;
    atBottomRef.current = true;
  }, [messages.length]);

  const followMedia = () => {
    const list = listRef.current;
    if (list && atBottomRef.current) list.scrollTop = list.scrollHeight;
  };

  // Focus on opening only: moving focus as the email becomes valid would yank the keyboard.
  const focusedOnce = useRef(false);
  useEffect(() => {
    if (!open || loading || focusedOnce.current) return;
    focusedOnce.current = true;
    if (needsEmail) emailRef.current?.focus({ preventScroll: true });
    else inputRef.current?.focus({ preventScroll: true });
  }, [open, loading, needsEmail]);

  function askForEmail(): void {
    setEmailError("Enter your email to start the chat.");
    emailRef.current?.focus();
  }

  async function submit(event?: React.FormEvent) {
    event?.preventDefault();
    const text = draft.trim();
    if (!text || sending) return;
    if (blocked) return askForEmail();
    setDraft("");
    setShowEmoji(false);
    const sent = await send(text, needsEmail ? { email: email.trim() } : undefined);
    if (!sent && needsEmail) {
      setDraft(text);
      askForEmail();
    }
  }

  async function pick(file: File | undefined) {
    setFileError(null);
    if (fileRef.current) fileRef.current.value = "";
    if (!file) return;
    if (blocked) return askForEmail();
    const error = await sendFile(file, draft, needsEmail ? email.trim() : undefined);
    if (error) setFileError(error);
    else setDraft("");
  }

  return (
    <section role="dialog" aria-modal="false" aria-labelledby={titleId} className="flex h-full min-h-0 flex-col bg-cream-100">
      {/* touch-none: on a phone the header is the card's drag handle (chat-widget.tsx). */}
      <header className="relative flex shrink-0 touch-none items-center gap-3 bg-gradient-to-br from-teal-dark via-teal to-teal-light px-4 pb-3 pt-4 text-cream-50 md:touch-auto md:pt-3">
        <span aria-hidden className="absolute left-1/2 top-1.5 h-1 w-9 -translate-x-1/2 rounded-full bg-cream-50/40 md:hidden" />
        <PawMark size={40} tile className="shadow-[0_6px_14px_-6px_rgba(0,0,0,0.5)] ring-1 ring-cream-50/30" />
        <div className="min-w-0 flex-1">
          <h2 id={titleId} className="truncate font-display text-[17px] font-semibold leading-tight tracking-tight">
            {KENNEL.name}
          </h2>
          {/* Always shown, by the owner's choice: a decorative light, not live
              presence. The team is alerted on their phones, so it costs no request. */}
          <p className="mt-0.5 flex items-center gap-2 text-xs font-medium text-cream-50/90">
            <span aria-hidden className="chat-online" />
            Admin online
          </p>
        </div>
        <button
          type="button"
          onClick={onClose}
          aria-label="Close chat"
          className="grid size-11 shrink-0 place-items-center rounded-full text-cream-50/85 transition hover:bg-white/15 hover:text-cream-50"
        >
          <X className="size-5" aria-hidden />
        </button>
      </header>

      {/* The haloed puppy, faded and soft-focus, sits still behind the thread. */}
      <div className="relative flex min-h-0 flex-1 flex-col">
      <div aria-hidden className="chat-backdrop" />
      <div
        ref={listRef}
        onScroll={() => {
          const list = listRef.current;
          if (list) atBottomRef.current = list.scrollHeight - list.scrollTop - list.clientHeight < 80;
        }}
        aria-live="polite"
        aria-relevant="additions"
        className="chat-scroll relative min-h-0 flex-1 space-y-2 overflow-y-auto overscroll-contain px-3 py-4"
      >
        {loading && messages.length === 0 ? (
          <div className="space-y-3" aria-hidden>
            {[0, 1, 2].map((i) => (
              <div key={i} className={cn("flex", i === 1 ? "justify-end" : "justify-start")}>
                <div className={cn("h-10 animate-pulse rounded-[20px] bg-cream-200", i === 1 ? "w-40" : "w-52")} />
              </div>
            ))}
          </div>
        ) : unavailable && firstContact ? (
          <div className="flex min-h-full flex-col justify-center px-4 text-center">
            <p className="font-display text-lg tracking-tight text-ink">Chat is resting for a moment</p>
            <p className="mx-auto mt-1.5 max-w-[34ch] text-[13px] leading-relaxed text-ink-muted">
              Please email us at{" "}
              <a className="font-medium text-teal underline underline-offset-4" href={`mailto:${KENNEL.inboxEmail}`}>
                {KENNEL.inboxEmail}
              </a>{" "}
              and we will get back to you.
            </p>
          </div>
        ) : firstContact ? (
          <div className="flex min-h-full flex-col justify-center px-2">
            <div className="text-center">
              <span className="mx-auto grid size-12 place-items-center rounded-2xl bg-terracotta text-cream-50 shadow-[0_12px_26px_-14px_rgba(201,90,69,0.9)]">
                <SendHorizontal className="size-5" aria-hidden />
              </span>
              <p className="mt-3 font-display text-lg tracking-tight text-ink">How can we help?</p>
              <p className="mx-auto mt-1.5 max-w-[34ch] text-[13px] leading-relaxed text-ink-muted">
                Ask about a puppy, a visit, delivery or anything else. A person on our team reads every message.
              </p>
            </div>
          </div>
        ) : (
          messages.map((m, i) => {
            const previous = messages[i - 1];
            const newDay =
              !previous || new Date(previous.createdAt).toDateString() !== new Date(m.createdAt).toDateString();
            return (
              <div key={m.id} className={newDay ? "space-y-2 pt-1" : ""}>
                {newDay ? (
                  <div className="flex justify-center py-1">
                    <span className="rounded-full bg-cream-50 px-3 py-1 text-[11px] font-medium text-ink-muted ring-1 ring-ink/10">
                      {dayLabel(m.createdAt)}
                    </span>
                  </div>
                ) : null}
                <Bubble m={m} onRetry={(failed) => void send(failed.body)} onMedia={followMedia} onOpen={setViewing} />
              </div>
            );
          })
        )}
        {publicId && !firstContact ? (
          <p className="pt-2 text-center text-[11px] text-ink-muted">
            Reference <span className="font-medium tabular-nums text-ink-soft">{publicId}</span>
          </p>
        ) : null}
      </div>
      </div>

      <form
        onSubmit={submit}
        aria-describedby={footId}
        className="relative shrink-0 border-t border-ink/10 bg-cream-50 px-3 pb-[calc(0.6rem+env(safe-area-inset-bottom))] pt-2.5"
      >
        {showEmoji ? (
          <EmojiTray
            className="absolute bottom-full left-3 mb-1"
            onClose={() => setShowEmoji(false)}
            onPick={(emoji) => {
              setDraft((d) => d + emoji);
              inputRef.current?.focus();
            }}
          />
        ) : null}

        {needsEmail ? (
          <div className="mb-2">
            <label htmlFor={emailId} className="mb-1.5 block px-1 text-[12px] font-medium text-ink-soft">
              Your email, to start the chat. We reply here, and by email if you leave.
            </label>
            <input
              ref={emailRef}
              id={emailId}
              type="email"
              inputMode="email"
              autoComplete="email"
              required
              value={email}
              onChange={(e) => {
                setEmail(e.target.value);
                if (emailError) setEmailError(null);
              }}
              aria-invalid={emailError ? true : undefined}
              aria-describedby={emailError ? `${emailId}-error` : undefined}
              placeholder="you@example.com"
              className={cn(
                "min-h-11 w-full rounded-2xl border bg-white px-4 text-[16px] text-ink placeholder:text-ink-muted/70 md:text-sm",
                emailError ? "border-terracotta-dark" : "border-ink/20",
              )}
            />
            {emailError ? (
              <p id={`${emailId}-error`} role="alert" className="mt-1.5 px-1 text-[12px] font-medium text-terracotta-dark">
                {emailError}
              </p>
            ) : null}
          </div>
        ) : null}

        {fileError ? (
          <p role="alert" className="mb-2 px-1 text-[12px] font-medium text-terracotta-dark">
            {fileError}
          </p>
        ) : null}

        <div className="flex items-end gap-1.5 rounded-[24px] bg-cream-200/70 p-1.5 ring-teal/40 focus-within:ring-2">
          {attachments ? (
            <>
              <input
                ref={fileRef}
                type="file"
                accept="image/*"
                className="sr-only"
                tabIndex={-1}
                aria-hidden
                onChange={(e) => void pick(e.target.files?.[0])}
              />
              <button
                type="button"
                onClick={() => (blocked ? askForEmail() : fileRef.current?.click())}
                disabled={sending}
                aria-label="Send a photo"
                className="grid size-11 shrink-0 place-items-center rounded-full bg-cream-50 text-ink-muted transition hover:text-ink disabled:opacity-40"
              >
                <ImagePlus className="size-[18px]" aria-hidden />
              </button>
            </>
          ) : null}
          <button
            type="button"
            onPointerDown={(e) => e.stopPropagation()}
            onClick={() => setShowEmoji((v) => !v)}
            aria-label="Add emoji"
            aria-expanded={showEmoji}
            className="hidden size-11 shrink-0 place-items-center rounded-full bg-cream-50 text-ink-muted transition hover:text-ink md:grid"
          >
            <Smile className="size-[18px]" aria-hidden />
          </button>
          <textarea
            ref={inputRef}
            value={draft}
            rows={1}
            maxLength={4000}
            onChange={(e) => setDraft(e.target.value)}
            onKeyDown={(e) => {
              // Enter is a new line (Splash's owner rule: a half-written message must
              // never go out by reaching for the next line). Ctrl/Cmd+Enter sends.
              if (e.key === "Enter" && (e.metaKey || e.ctrlKey)) {
                e.preventDefault();
                void submit();
              }
            }}
            enterKeyHint="enter"
            placeholder="Write a message"
            aria-label="Message"
            // 16px on phones stops iOS zooming the page when the field takes focus.
            className="max-h-32 min-h-11 flex-1 resize-none bg-transparent px-2 py-2.5 text-[16px] leading-snug text-ink placeholder:text-ink-muted/70 focus:shadow-none focus:outline-none focus-visible:shadow-none md:text-[15px]"
          />
          <button
            type="submit"
            disabled={!draft.trim() || sending || blocked}
            aria-label="Send message"
            className="grid size-11 shrink-0 place-items-center rounded-full bg-terracotta text-cream-50 shadow-[0_8px_18px_-10px_rgba(201,90,69,0.9)] transition hover:bg-terracotta-dark active:scale-95 disabled:bg-terracotta/40 disabled:shadow-none"
          >
            <SendHorizontal className="size-[18px]" aria-hidden />
          </button>
        </div>

        <p id={footId} className="mt-2 text-balance text-center text-[10.5px] leading-snug text-ink-muted">
          <Lock className="-mt-0.5 mr-1 inline size-3" aria-hidden />
          Private, encrypted chat. Only our team and you see these messages.
        </p>
      </form>
      <AttachmentViewer item={viewing} onClose={closeViewer} />
    </section>
  );
}
