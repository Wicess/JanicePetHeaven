import { Suspense } from "react";
import { ChatInbox } from "@/components/admin/chat/chat-inbox";

export const metadata = { title: "Messages" };
export const dynamic = "force-dynamic";

/**
 * The live-chat inbox. The admin layout has already checked the session; the
 * inbox's API routes check it again themselves (lib/chat/admin-guard.ts).
 * Everything here is fetched by the client: on open, on a ping from the silent
 * staff topic, and on return to the tab — never on a timer while the live
 * stream is up.
 */
export default function MessagesPage() {
  return (
    <Suspense fallback={null}>
      <ChatInbox />
    </Suspense>
  );
}
