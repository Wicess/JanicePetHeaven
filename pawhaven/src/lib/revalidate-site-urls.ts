import { revalidatePath } from "next/cache";

/**
 * Rebuilds the three URL lists (sitemap.xml, urls.txt, /site-map) now,
 * instead of at their hourly refresh. Call after any admin change that adds,
 * removes or renames a public page — a puppy, a status change, a product.
 */
export function revalidateSiteUrls() {
  revalidatePath("/sitemap.xml");
  revalidatePath("/urls.txt");
  revalidatePath("/site-map");
}
