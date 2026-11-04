import manifest from "@/lib/blog-images.json";

/**
 * Which blog pictures exist, written by `npm run blog:images` from the files
 * in public/images/blog/<slug>/. A post's [[image n="…"]] renders only when
 * its file is listed here, so posts can be live before their pictures are.
 */
const FILES = manifest as Record<string, Record<string, string>>;

/** "/images/blog/<slug>/<file>" for image `n` (or "cover"), or null. */
export function blogImage(slug: string, n: string): string | null {
  const file = FILES[slug]?.[n];
  return file ? `/images/blog/${slug}/${file}` : null;
}
