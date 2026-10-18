import "server-only";
import { S3Client, DeleteObjectCommand } from "@aws-sdk/client-s3";

/* Pet photos and videos live in a Cloudflare R2 bucket, served from
   R2_PUBLIC_URL. R2 speaks the S3 API, so the stock AWS client does the work. */

const publicBase = () => (process.env.R2_PUBLIC_URL ?? "").replace(/\/$/, "");

export const storageConfigured = () =>
  Boolean(
    process.env.R2_ENDPOINT &&
      process.env.R2_ACCESS_KEY_ID &&
      process.env.R2_SECRET_ACCESS_KEY &&
      process.env.R2_BUCKET &&
      process.env.R2_PUBLIC_URL,
  );

let client: S3Client | null = null;
const s3 = () =>
  (client ??= new S3Client({
    region: "auto",
    endpoint: process.env.R2_ENDPOINT,
    credentials: {
      accessKeyId: process.env.R2_ACCESS_KEY_ID ?? "",
      secretAccessKey: process.env.R2_SECRET_ACCESS_KEY ?? "",
    },
  }));

/** True when the URL points at our bucket rather than local /public or a third party. */
export const isStorageUrl = (url: string) => Boolean(publicBase()) && url.startsWith(publicBase() + "/");

/** `https://pub-….r2.dev/pawhaven/pets/x/a.webp` → `pawhaven/pets/x/a.webp` */
export function keyFromUrl(url: string): string | null {
  if (!isStorageUrl(url)) return null;
  const key = decodeURIComponent(url.slice(publicBase().length + 1).split(/[?#]/)[0]);
  return key || null;
}

/**
 * Deletes an object by its public URL. Never throws — a failed remote delete
 * must not block the database row from being removed, or the admin ends up
 * unable to delete anything. Returns what happened so the caller can log it.
 */
export async function destroyByUrl(url: string): Promise<{ deleted: boolean; reason?: string }> {
  if (!storageConfigured()) return { deleted: false, reason: "storage not configured" };
  if (!isStorageUrl(url)) return { deleted: false, reason: "not a storage URL" };

  const key = keyFromUrl(url);
  if (!key) return { deleted: false, reason: "could not parse key" };

  try {
    await s3().send(new DeleteObjectCommand({ Bucket: process.env.R2_BUCKET, Key: key }));
    return { deleted: true };
  } catch (e) {
    return { deleted: false, reason: String((e as Error)?.message ?? e).slice(0, 120) };
  }
}

/** Bulk helper for the paths that remove several rows at once. */
export async function destroyMany(items: { url: string }[]) {
  const results = await Promise.all(items.map((i) => destroyByUrl(i.url)));
  return {
    deleted: results.filter((r) => r.deleted).length,
    skipped: results.filter((r) => !r.deleted).length,
  };
}
