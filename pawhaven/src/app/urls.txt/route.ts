import { getSiteUrls } from "@/lib/site-urls";

/**
 * /urls.txt — every indexable URL, one per line.
 *
 * A plain-text sitemap (Google and Bing accept this format) and the easiest
 * file to hand to anyone who needs "all the links on the site". Same source
 * as /sitemap.xml, so it updates itself when puppies or posts change.
 */
export const revalidate = 3600;

export async function GET() {
  const urls = await getSiteUrls();
  return new Response(urls.map((u) => u.url).join("\n") + "\n", {
    headers: { "Content-Type": "text/plain; charset=utf-8" },
  });
}
