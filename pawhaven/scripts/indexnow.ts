/**
 * Submits every URL in the live sitemap to IndexNow, so Bing (and through it
 * ChatGPT search and Copilot) picks up new and changed pages in minutes
 * rather than whenever it next crawls.
 *
 *   INDEXNOW_KEY=... NEXT_PUBLIC_SITE_URL=https://yourdomain.com npm run indexnow
 *
 * Run it after a deploy that adds or changes pages. Needs the production
 * site to be serving /indexnow-key.txt with the same key.
 */

const site = process.env.NEXT_PUBLIC_SITE_URL?.replace(/\/$/, "");
const key = process.env.INDEXNOW_KEY;

async function main() {
  if (!site || !key) {
    throw new Error("Set NEXT_PUBLIC_SITE_URL and INDEXNOW_KEY.");
  }
  const keyCheck = await fetch(`${site}/indexnow-key.txt`);
  if (!keyCheck.ok || (await keyCheck.text()).trim() !== key) {
    throw new Error(`${site}/indexnow-key.txt does not serve this key yet — deploy with INDEXNOW_KEY set first.`);
  }

  const sitemap = await (await fetch(`${site}/sitemap.xml`)).text();
  const urls = [...sitemap.matchAll(/<loc>(.*?)<\/loc>/g)].map((m) => m[1]);
  const host = new URL(site).host;

  // The API accepts up to 10,000 URLs per request.
  for (let i = 0; i < urls.length; i += 10_000) {
    const res = await fetch("https://api.indexnow.org/indexnow", {
      method: "POST",
      headers: { "Content-Type": "application/json; charset=utf-8" },
      body: JSON.stringify({
        host,
        key,
        keyLocation: `${site}/indexnow-key.txt`,
        urlList: urls.slice(i, i + 10_000),
      }),
    });
    console.log(`Submitted ${Math.min(urls.length - i, 10_000)} URLs → HTTP ${res.status}`);
    if (res.status >= 400) console.log(await res.text());
  }
}

main().catch((e) => {
  console.error(e instanceof Error ? e.message : e);
  process.exit(1);
});
