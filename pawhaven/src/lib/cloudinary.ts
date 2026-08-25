import "server-only";
import { v2 as cloudinary } from "cloudinary";

cloudinary.config({
  cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
  api_key: process.env.CLOUDINARY_API_KEY,
  api_secret: process.env.CLOUDINARY_API_SECRET,
  secure: true,
});

export const cloudinaryConfigured = () =>
  Boolean(
    process.env.CLOUDINARY_CLOUD_NAME &&
      process.env.CLOUDINARY_API_KEY &&
      process.env.CLOUDINARY_API_SECRET,
  );

/**
 * Recovers the public_id from a delivery URL.
 *
 *   https://res.cloudinary.com/<cloud>/image/upload/v1712/pawhaven/pets/x/a.webp
 *                                                        ^--------- public_id ---------^
 *
 * Everything up to and including `/upload/` is dropped, then an optional
 * version segment (`v1712…`) and any transformation segment, then the file
 * extension. Returns null for URLs that aren't Cloudinary's.
 */
export function publicIdFromUrl(url: string): string | null {
  if (!url.includes("res.cloudinary.com")) return null;
  const after = url.split("/upload/")[1];
  if (!after) return null;

  const parts = after.split("/").filter(Boolean);
  /* Drop leading transformation segments (they contain a `,` or are `w_800`
     style) and the version marker. */
  while (
    parts.length > 1 &&
    (/^v\d+$/.test(parts[0]) || /^[a-z]{1,3}_[^/]+/.test(parts[0]))
  ) {
    parts.shift();
  }
  const joined = parts.join("/");
  return joined.replace(/\.[a-z0-9]+$/i, "") || null;
}

/** True when the URL points at Cloudinary rather than local /public. */
export const isCloudinaryUrl = (url: string) => url.includes("res.cloudinary.com");

/**
 * Deletes an asset by delivery URL. Never throws — a failed remote delete must
 * not block the database row from being removed, or the admin ends up unable to
 * delete anything. Returns what happened so the caller can log it.
 */
export async function destroyByUrl(
  url: string,
  kind: "PHOTO" | "VIDEO",
): Promise<{ deleted: boolean; reason?: string }> {
  if (!isCloudinaryUrl(url)) return { deleted: false, reason: "not a Cloudinary URL" };
  if (!cloudinaryConfigured()) return { deleted: false, reason: "Cloudinary not configured" };

  const publicId = publicIdFromUrl(url);
  if (!publicId) return { deleted: false, reason: "could not parse public_id" };

  try {
    const res = await cloudinary.uploader.destroy(publicId, {
      resource_type: kind === "VIDEO" ? "video" : "image",
      invalidate: true,
    });
    return { deleted: res.result === "ok", reason: res.result };
  } catch (e) {
    return { deleted: false, reason: String((e as Error)?.message ?? e).slice(0, 120) };
  }
}

/** Bulk helper for the paths that remove several rows at once. */
export async function destroyMany(items: { url: string; type: "PHOTO" | "VIDEO" }[]) {
  const results = await Promise.all(items.map((i) => destroyByUrl(i.url, i.type)));
  return {
    deleted: results.filter((r) => r.deleted).length,
    skipped: results.filter((r) => !r.deleted).length,
  };
}
