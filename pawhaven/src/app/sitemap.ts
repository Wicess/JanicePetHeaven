import type { MetadataRoute } from "next";
import { getSiteUrls } from "@/lib/site-urls";

/**
 * /sitemap.xml — every indexable URL, with puppy and product photos as an
 * image sitemap. Built from lib/site-urls.ts, the same list behind /urls.txt
 * and the /site-map page.
 *
 * Rebuilt at most hourly, and immediately when a puppy, post or product is
 * saved in the admin (those actions revalidate this path).
 */
export const revalidate = 3600;

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const urls = await getSiteUrls();
  return urls.map((u) => ({
    url: u.url,
    ...(u.lastModified ? { lastModified: u.lastModified } : {}),
    ...(u.changeFrequency ? { changeFrequency: u.changeFrequency } : {}),
    priority: u.priority,
    ...(u.images?.length ? { images: u.images } : {}),
  }));
}
