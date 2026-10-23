import "server-only";
import { after } from "next/server";
import { SITE } from "@/lib/seo";

/**
 * Tells IndexNow engines (Bing — which feeds ChatGPT search and Copilot —
 * Yandex, Seznam, Naver) that these pages changed, so they are recrawled in
 * minutes instead of whenever the crawler next comes round.
 *
 * Runs after the admin's response is sent and never throws. Only active on
 * the real site with INDEXNOW_KEY set: pinging for localhost or a preview
 * would be rejected anyway and only burns the key's reputation.
 */
export function pingIndexNow(paths: string[]) {
  const key = process.env.INDEXNOW_KEY;
  const base = SITE.url.replace(/\/$/, "");
  if (!key || !paths.length || /localhost|127\.0\.0\.1|vercel\.app/.test(base)) return;
  if (process.env.VERCEL_ENV && process.env.VERCEL_ENV !== "production") return;

  const urlList = [...new Set(paths.map((p) => (p.startsWith("http") ? p : `${base}${p}`)))];
  const send = async () => {
    try {
      const res = await fetch("https://api.indexnow.org/indexnow", {
        method: "POST",
        headers: { "Content-Type": "application/json; charset=utf-8" },
        body: JSON.stringify({ host: new URL(base).host, key, keyLocation: `${base}/indexnow-key.txt`, urlList }),
        signal: AbortSignal.timeout(8000),
      });
      if (res.status >= 400) console.warn(`[indexnow] HTTP ${res.status} for ${urlList.length} URLs`);
    } catch (err) {
      console.warn("[indexnow] ping failed", err instanceof Error ? err.message : err);
    }
  };
  try {
    after(send);
  } catch {
    void send();
  }
}
