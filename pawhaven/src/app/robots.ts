import type { MetadataRoute } from "next";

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
 * `llms.txt` is deliberately NOT used: Google has said on the record it does
 * not support it, ClaudeBot effectively ignores it, and OpenAI points to
 * robots.txt for crawler control.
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
  "/donate/thanks",
  // The enquiry form is a conversion step, not a landing page.
  "/adopt/*/request",
];

export default function robots(): MetadataRoute.Robots {
  const siteUrl =
    process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000";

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
