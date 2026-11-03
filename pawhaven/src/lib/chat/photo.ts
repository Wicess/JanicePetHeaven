import "server-only";
import sharp from "sharp";

/**
 * A photo sent in the chat, decided by DECODING it, never by its name or the
 * browser's claimed type (both are attacker-controlled on a public endpoint).
 *
 * Every photo is re-encoded to WebP: anything that is not a real raster image
 * fails to decode and is refused, SVG and other script-carrying formats cannot
 * get through, and the EXIF block — which on a phone photo carries the GPS
 * position of the customer's home — is dropped. It is also resized to at most
 * 2048px, so a 12 MB camera original costs a fraction of that to store and to
 * load in the chat.
 */

export const MAX_PHOTO_BYTES = 15 * 1024 * 1024;

export type PhotoCheck =
  | { readonly ok: true; readonly bytes: Buffer; readonly contentType: "image/webp"; readonly ext: "webp" }
  | { readonly ok: false; readonly error: string };

export async function preparePhoto(input: Uint8Array): Promise<PhotoCheck> {
  if (input.byteLength === 0) return { ok: false, error: "That file is empty." };
  if (input.byteLength > MAX_PHOTO_BYTES) {
    return { ok: false, error: "That photo is too large — the limit is 15 MB." };
  }
  try {
    const bytes = await sharp(input, { limitInputPixels: 40_000_000, failOn: "error" })
      .rotate() // honour the camera's orientation before the EXIF is dropped
      .resize({ width: 2048, height: 2048, fit: "inside", withoutEnlargement: true })
      .webp({ quality: 82 })
      .toBuffer();
    return { ok: true, bytes, contentType: "image/webp", ext: "webp" };
  } catch {
    return {
      ok: false,
      error: "Please send a photo (JPG, PNG, WebP or AVIF).",
    };
  }
}

/** A display name for the stored photo. Never a path, never used to read. */
export function photoName(raw: string): string {
  const base = raw.replace(/\.[^.]*$/, "").replace(/[^\w. -]/g, "").trim().slice(0, 100);
  return `${base || "photo"}.webp`;
}
