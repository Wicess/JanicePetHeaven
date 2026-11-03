"use client";

/**
 * Make a phone photo small enough to send before it leaves the device.
 *
 * Vercel refuses request bodies over 4.5 MB and a modern phone photo is often
 * larger, so anything big (or in a format the server cannot decode, like an
 * iPhone's HEIC) is redrawn here as a JPEG of at most 2048px. The server
 * re-encodes it again anyway (src/lib/chat/photo.ts); this only gets it there.
 * If the browser cannot decode it, the original goes and the server decides.
 */
const MAX_EDGE = 2048;
const SMALL_ENOUGH = 1_500_000;

export async function shrinkPhoto(file: File): Promise<File> {
  const heic = /hei[cf]/i.test(file.type) || /\.hei[cf]$/i.test(file.name);
  if (!heic && file.size <= SMALL_ENOUGH) return file;
  try {
    const bitmap = await createImageBitmap(file, { imageOrientation: "from-image" });
    const scale = Math.min(1, MAX_EDGE / Math.max(bitmap.width, bitmap.height));
    const width = Math.round(bitmap.width * scale);
    const height = Math.round(bitmap.height * scale);
    const canvas = document.createElement("canvas");
    canvas.width = width;
    canvas.height = height;
    const ctx = canvas.getContext("2d");
    if (!ctx) return file;
    ctx.drawImage(bitmap, 0, 0, width, height);
    bitmap.close();
    const blob = await new Promise<Blob | null>((resolve) => canvas.toBlob(resolve, "image/jpeg", 0.86));
    if (!blob) return file;
    const name = `${file.name.replace(/\.[^.]*$/, "") || "photo"}.jpg`;
    return new File([blob], name, { type: "image/jpeg" });
  } catch {
    return file;
  }
}
