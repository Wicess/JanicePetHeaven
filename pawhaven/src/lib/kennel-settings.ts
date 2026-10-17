import "server-only";
import { db } from "@/lib/db";
import { applyKennelSettings } from "@/lib/kennel";

/**
 * Keeps KENNEL's editable fields (licence, permit, phone, legal name,
 * address) in step with the KennelSettings row an admin edits at
 * /admin/settings.
 *
 * KENNEL is read synchronously in ~30 places (pages, emails, the PDF, the
 * schema), so rather than make every one of them async, the values live in
 * a process-wide store that this module refreshes: on boot (instrumentation),
 * at most once a minute after that, and immediately when an admin saves.
 */
const TTL_MS = 60_000;
let loadedAt = 0;
let inflight: Promise<void> | null = null;

export async function refreshKennelSettings(force = false): Promise<void> {
  if (!force && Date.now() - loadedAt < TTL_MS) return;
  if (inflight) return inflight;
  inflight = (async () => {
    try {
      const row = await db.kennelSettings.findUnique({
        where: { id: "default" },
      });
      applyKennelSettings(row);
      loadedAt = Date.now();
    } catch (err) {
      // Table not migrated yet, or the database is unreachable: keep the
      // current values (the defaults in lib/kennel.ts on a cold start) and
      // try again on the next request rather than failing the page.
      if (loadedAt === 0) {
        console.warn("[kennel-settings] could not load settings; using defaults", err instanceof Error ? err.message : err);
      }
      loadedAt = Date.now() - TTL_MS / 2;
    } finally {
      inflight = null;
    }
  })();
  return inflight;
}
