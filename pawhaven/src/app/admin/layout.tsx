import { headers } from "next/headers";
import type { Metadata } from "next";
import { requireAdmin, AdminDatastoreError } from "@/lib/admin";
import { AdminSidebar } from "@/components/admin/admin-sidebar";
import { AdminDrawer } from "@/components/admin/admin-drawer";
import { DatastoreUnavailable } from "@/components/admin/datastore-unavailable";
import { db } from "@/lib/db";

export const metadata: Metadata = {
  title: { default: "Admin", template: "%s · Janice Pet Heaven Admin" },
  robots: { index: false, follow: false },
};

export const dynamic = "force-dynamic";

export default async function AdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  let user;
  try {
    user = await requireAdmin();
  } catch (err) {
    /*
     * Only the datastore case is handled here. Everything else — including the
     * NEXT_REDIRECT that `redirect()` throws for anonymous and non-admin
     * sessions — is rethrown untouched, because swallowing it would break the
     * guard entirely.
     *
     * This block exists because `admin/error.tsx` is rendered *inside* this
     * layout and therefore cannot catch what this layout throws. Without it, a
     * sleeping database means a raw framework error page on every admin route.
     */
    if (err instanceof AdminDatastoreError) {
      return <DatastoreUnavailable />;
    }
    throw err;
  }

  // Set by the middleware on every matched request. Falling back to "/admin"
  // rather than "" means a missing header highlights the dashboard instead of
  // leaving the whole rail dead.
  const pathname = (await headers()).get("x-pathname") ?? "/admin";

  // Unread chats beside "Messages". One indexed aggregate per admin page
  // render, never on a timer; 0 if the chat tables are not created yet.
  const unreadChats = await db.supportThread
    .aggregate({ _sum: { unreadForAdmin: true } })
    .then((r) => r._sum.unreadForAdmin ?? 0)
    .catch(() => 0);
  const badges = { "/admin/messages": unreadChats };

  return (
    <div className="min-h-screen bg-cream-100 text-ink">
      {/* Desktop rail */}
      <aside className="fixed inset-y-0 left-0 z-30 hidden w-64 lg:block">
        <AdminSidebar user={user} pathname={pathname} badges={badges} />
      </aside>

      {/* Mobile bar + drawer, wrapping the very same sidebar */}
      <AdminDrawer>
        <AdminSidebar user={user} pathname={pathname} badges={badges} />
      </AdminDrawer>

      <main className="pt-14 lg:pl-64 lg:pt-0">{children}</main>
    </div>
  );
}
