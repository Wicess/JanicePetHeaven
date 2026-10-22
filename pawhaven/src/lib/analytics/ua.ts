/**
 * User-agent parsing for the analytics dashboards. Deliberately small:
 * device class, browser family and OS family are all the panels show, and a
 * 40 kB UA library for three labels is not worth shipping to a route handler.
 */

const BOT_RE =
  /bot\b|bot\/|crawl|spider|slurp|preview|monitor|uptime|pingdom|datadog|headless|puppeteer|playwright|selenium|phantom|lighthouse|pagespeed|gtmetrix|adsbot|mediapartners|facebookexternalhit|facebot|whatsapp|twitterbot|telegrambot|discordbot|slackbot|linkedinbot|embedly|quora link|pinterest|vercel|axios|node-fetch|undici|python|curl\/|wget\/|go-http-client|okhttp|java\/|libwww|scrapy|httpclient|feedfetcher|ahrefs|semrush|mj12|dotbot|petalbot|bytespider|yandex|baiduspider|duckduckbot|bingpreview|applebot|gptbot|claudebot|perplexity|ccbot|amazonbot|meta-externalagent/i;

export function isBotUserAgent(ua: string | null | undefined): boolean {
  if (!ua || ua.length < 20) return true;
  return BOT_RE.test(ua);
}

export function parseUserAgent(ua: string | null | undefined): {
  device: "mobile" | "tablet" | "desktop";
  browser: string;
  os: string;
} {
  const s = ua ?? "";
  const device = /ipad|tablet|kindle|silk|playbook|(android(?!.*mobile))/i.test(s)
    ? "tablet"
    : /mobi|iphone|ipod|android.*mobile|windows phone|blackberry/i.test(s)
      ? "mobile"
      : "desktop";

  const browser = /edg\//i.test(s)
    ? "Edge"
    : /opr\/|opera/i.test(s)
      ? "Opera"
      : /samsungbrowser/i.test(s)
        ? "Samsung Internet"
        : /fxios|firefox/i.test(s)
          ? "Firefox"
          : /crios|chrome|chromium/i.test(s)
            ? "Chrome"
            : /safari/i.test(s)
              ? "Safari"
              : "Other";

  const os = /iphone|ipad|ipod/i.test(s)
    ? "iOS"
    : /android/i.test(s)
      ? "Android"
      : /windows/i.test(s)
        ? "Windows"
        : /mac os x|macintosh/i.test(s)
          ? "macOS"
          : /cros/i.test(s)
            ? "ChromeOS"
            : /linux/i.test(s)
              ? "Linux"
              : "Other";

  return { device, browser, os };
}
