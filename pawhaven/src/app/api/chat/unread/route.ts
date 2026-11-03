import { NextResponse } from "next/server";
import { findThread, visitorId } from "@/lib/chat/core";
import { threadTopic } from "@/lib/chat/live-topic";

/**
 * How many team messages this visitor has not read, plus their live topic.
 *
 * One small indexed read, made only for a visitor who HAS a conversation:
 * once per full page load, then only when their topic is pinged or they come
 * back to the tab (components/chat/unread-watcher.tsx). A visitor who never
 * opened the chat never calls this at all.
 */
export async function GET(): Promise<Response> {
  try {
    const thread = await findThread(await visitorId(false));
    return NextResponse.json(
      {
        unread: thread?.unreadForCustomer ?? 0,
        hasThread: Boolean(thread),
        topic: thread ? threadTopic(thread.id) : null,
      },
      { headers: { "Cache-Control": "no-store" } },
    );
  } catch {
    // Missing tables or a sleeping database: report nothing, change nothing.
    return NextResponse.json({ unavailable: true }, { status: 503 });
  }
}
