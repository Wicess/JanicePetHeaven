/**
 * Traffic channel from the referrer and UTM tags — the "where do buyers come
 * from" split the SEO work is measured against.
 */

export type Channel = "organic" | "paid" | "social" | "email" | "referral" | "direct" | "ai";

const SEARCH = /(^|\.)(google|bing|yahoo|duckduckgo|ecosia|yandex|baidu|brave|startpage|qwant|aol|ask)\./i;
const SOCIAL = /(^|\.)(facebook|fb|instagram|t\.co|twitter|x\.com|tiktok|pinterest|reddit|youtube|youtu\.be|linkedin|lnkd|snapchat|threads|nextdoor|whatsapp|telegram|messenger)\b/i;
const AI = /(^|\.)(chatgpt|openai|perplexity|claude|anthropic|gemini|copilot|bard|you\.com|phind)\b/i;
const EMAIL = /(^|\.)(mail\.|outlook|gmail|yahoo\.mail|proton)/i;

export function refererDomain(referer: string | null | undefined): string | null {
  if (!referer) return null;
  try {
    return new URL(referer).hostname.replace(/^www\./, "").toLowerCase() || null;
  } catch {
    return null;
  }
}

export function classifyChannel(opts: {
  refererDomain: string | null;
  utmSource?: string | null;
  utmMedium?: string | null;
}): Channel {
  const medium = (opts.utmMedium ?? "").toLowerCase();
  const source = (opts.utmSource ?? "").toLowerCase();
  if (/cpc|ppc|paid|display|ads?$/.test(medium)) return "paid";
  if (medium === "email" || source === "newsletter" || medium === "newsletter") return "email";
  if (/social/.test(medium)) return "social";
  const d = opts.refererDomain;
  if (!d) return source ? "referral" : "direct";
  if (AI.test(d)) return "ai";
  if (SEARCH.test(d)) return "organic";
  if (SOCIAL.test(d)) return "social";
  if (EMAIL.test(d)) return "email";
  return "referral";
}

export const CHANNEL_LABEL: Record<Channel, string> = {
  organic: "Organic search",
  paid: "Paid",
  social: "Social",
  email: "Email",
  referral: "Referral",
  direct: "Direct",
  ai: "AI assistants",
};
