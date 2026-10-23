import type { MetadataRoute } from "next";
import { SITE } from "@/lib/seo";

/**
 * Crawlers that read the site to answer questions, rather than to build a
 * search index.
 *
 * These get the same access as everyone else, on purpose. Roughly half of US
 * searches now return an AI Overview, and under 10% of the sources those
 * engines cite rank in Google's organic top ten — so blocking them forfeits a
 * channel that traditional SEO cannot win back. Named explicitly rather than
 * left to the "*" rule so the decision is visible and easy to reverse.
 *
 * /llms.txt exists but is not relied on: Google has said it does not use it,
 * and robots.txt is what crawlers actually obey. It is a free, consistent
 * summary for the assistants and agents that do read it.
 */
const AI_AGENTS = [
  "GPTBot",          // OpenAI, training + retrieval
  "OAI-SearchBot",   // OpenAI, ChatGPT search index
  "ChatGPT-User",    // OpenAI, live fetch when a user asks
  "ClaudeBot",       // Anthropic
  "Claude-User",     // Anthropic, live fetch
  "PerplexityBot",   // Perplexity index
  "Perplexity-User", // Perplexity, live fetch
  "Google-Extended", // Gemini grounding / training
  "Applebot-Extended",
  "meta-externalagent",
  "Bytespider",
  "cohere-ai",
];

/** Never indexable: staff tooling, transactional flows, and personal areas. */
const PRIVATE_PATHS = [
  "/admin",
  "/admin/",
  "/account",
  "/account/",
  "/api/",
  "/sign-in",
  "/sign-out",
  "/checkout",
  "/cart",
  "/orders/",
  "/apply/",
  "/design-system",
  // The enquiry form is a conversion step, not a landing page.
  "/adopt/*/request",
  // Campaign short links only redirect; the destination is what ranks.
  "/r/",
];

export default function robots(): MetadataRoute.Robots {
  const siteUrl = SITE.url;

  return {
    rules: [
      {
        userAgent: "*",
        allow: ["/"],
        disallow: PRIVATE_PATHS,
      },
      // Same surface as a search crawler: the public catalogue and the breed
      // guides, never the admin, checkout, or a buyer's own account.
      ...AI_AGENTS.map((userAgent) => ({
        userAgent,
        allow: ["/"],
        disallow: PRIVATE_PATHS,
      })),
    ],
    sitemap: `${siteUrl}/sitemap.xml`,
    host: siteUrl,
  };
}
