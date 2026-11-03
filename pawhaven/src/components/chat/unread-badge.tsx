"use client";

import { useSyncExternalStore } from "react";
import { getUnread, getUnreadServer, subscribeUnread } from "@/lib/chat/unread-store";
import { cn } from "@/lib/utils";

/** The unread-reply count on the chat launcher. Renders nothing at zero. */
export function ChatUnreadBadge({ className }: { className?: string }) {
  const unread = useSyncExternalStore(subscribeUnread, getUnread, getUnreadServer);
  if (unread <= 0) return null;
  return (
    <span
      className={cn(
        "pointer-events-none absolute inline-flex min-w-5 items-center justify-center rounded-full bg-terracotta px-1.5 text-[11px] font-bold leading-5 text-cream-50 shadow-sm ring-2 ring-cream-50 tabular-nums",
        className ?? "-right-1 -top-1",
      )}
    >
      {unread > 99 ? "99+" : unread}
      <span className="sr-only"> unread {unread === 1 ? "reply" : "replies"}</span>
    </span>
  );
}
