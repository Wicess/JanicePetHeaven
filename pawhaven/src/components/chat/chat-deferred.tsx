"use client";

import { Suspense, lazy, useEffect, useState } from "react";
import { usePathname } from "next/navigation";

/*
  The live chat, loaded once the page is idle so it never competes with the
  page's own first paint (LCP/INP). The widget and the unread watcher arrive
  in their own chunk, and never on admin pages, which have the inbox instead.
*/
const ChatWidget = lazy(() => import("@/components/chat/chat-widget").then((m) => ({ default: m.ChatWidget })));
const UnreadWatcher = lazy(() =>
  import("@/components/chat/unread-watcher").then((m) => ({ default: m.UnreadWatcher })),
);

function useIdle(): boolean {
  const [ready, setReady] = useState(false);
  useEffect(() => {
    const w = window as Window & {
      requestIdleCallback?: (cb: () => void, opts?: { timeout: number }) => number;
      cancelIdleCallback?: (handle: number) => void;
    };
    if (typeof w.requestIdleCallback === "function") {
      const handle = w.requestIdleCallback(() => setReady(true), { timeout: 2500 });
      return () => w.cancelIdleCallback?.(handle);
    }
    const timer = window.setTimeout(() => setReady(true), 800);
    return () => window.clearTimeout(timer);
  }, []);
  return ready;
}

export function ChatDeferred() {
  const pathname = usePathname() ?? "";
  const ready = useIdle();
  if (!ready || /^\/admin(-login)?(\/|$)/.test(pathname)) return null;
  return (
    <Suspense fallback={null}>
      <ChatWidget />
      <UnreadWatcher />
    </Suspense>
  );
}
