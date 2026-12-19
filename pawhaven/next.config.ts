import { setDefaultAutoSelectFamilyAttemptTimeout } from "node:net";
import path from "node:path";
import type { NextConfig } from "next";

/* The image optimizer fetches every pet photo from the R2 bucket
   server-side. Node tries each resolved address for only 250ms before moving
   on; on a network with dead IPv6 and an IPv4 handshake slower than that,
   every attempt is abandoned, /_next/image returns 500 and only photos already
   in .next/cache/images appear. A second is still quick to fail over. */
setDefaultAutoSelectFamilyAttemptTimeout(1000);

const nextConfig: NextConfig = {
  // The repo root (one level up) has its own package-lock.json, so Next
  // guessed that as the workspace root. Pin it to this app.
  outputFileTracingRoot: path.join(__dirname),
  // Invoice fonts and wordmark are read from disk at render time (inside
  // server actions on many routes), so ship them with every server function.
  outputFileTracingIncludes: {
    "/**/*": ["./assets/invoice/**/*"],
  },
  // Load the WebSocket stack from node_modules instead of bundling it. Bundled,
  // ws loses its native bufferutil binding ("b.mask is not a function") and
  // every Prisma $transaction — chat messages, checkout, reservations, breed
  // renames — dies on its first frame. Plain queries go over HTTP and were
  // unaffected, which is why the rest of the site looked fine.
  serverExternalPackages: ["ws", "bufferutil", "utf-8-validate", "@neondatabase/serverless", "@prisma/adapter-neon"],
  // Put <title>, description and canonical in <head> for every visitor, not
  // just the bots Next recognises. Its default list misses AI crawlers
  // (GPTBot, ClaudeBot, PerplexityBot…), which then got the title streamed
  // into <body> after the page content — or not read at all.
  htmlLimitedBots: /.*/,
  images: {
    remotePatterns: [
      { protocol: "https", hostname: "images.unsplash.com" },
      { protocol: "https", hostname: "plus.unsplash.com" },
      { protocol: "https", hostname: "images.pexels.com" },
      /* Every pet photo is served from the R2 bucket — the local /public/pets
         originals were uploaded and purged, so without this next/image rejects
         the src. Cloudinary stays allowed so rows not yet migrated still load. */
      /* This site's own bucket, taken from R2_PUBLIC_URL so a new bucket or a
         custom domain needs no code change. */
      ...(process.env.R2_PUBLIC_URL
        ? [{ protocol: "https" as const, hostname: new URL(process.env.R2_PUBLIC_URL).hostname, pathname: "/**" }]
        : []),
      { protocol: "https", hostname: "res.cloudinary.com", pathname: "/**" },
    ],
    // Crisper photos site-wide (default is 75). 90 is still well-compressed
    // but visibly sharper for hero photos and product shots.
    qualities: [75, 85, 90, 95],
    formats: ["image/avif", "image/webp"],
  },
  /* Old URLs kept alive with permanent redirects. Retired breed hubs are
     redirected in app/breeds/[slug] instead, so a breed re-added in the
     admin is not shadowed by a redirect here. */
  async redirects() {
    return [
      // The team page listed a template roster, not real people. Temporary,
      // so a real "meet the team" page can take the URL back later.
      { source: "/team", destination: "/about", permanent: false },
      // The old per-puppy application form led to no deposit step; every
      // purchase now starts with the information-pack request.
      {
        source: "/apply/:slug",
        destination: "/adopt/:slug/request",
        permanent: true,
      },
      {
        source: "/apply/:slug/:rest*",
        destination: "/adopt/:slug/request",
        permanent: true,
      },
      // Addresses people type or other sites guess; each has a real home.
      ...Object.entries({
        "/home": "/",
        "/index.html": "/",
        "/puppies": "/adopt",
        "/available-puppies": "/adopt",
        "/pets": "/adopt",
        "/french-bulldog": "/breeds/french-bulldog",
        "/french-bulldogs": "/breeds/french-bulldog",
        "/cavapoo": "/breeds/cavapoo",
        "/cavapoos": "/breeds/cavapoo",
        "/poodle": "/breeds/poodle",
        "/poodles": "/breeds/poodle",
        "/dachshund": "/breeds/dachshund",
        "/dachshunds": "/breeds/dachshund",
        "/faqs": "/faq",
        "/contact-us": "/contact",
        "/about-us": "/about",
        "/privacy-policy": "/privacy",
        "/terms-of-service": "/terms",
        "/login": "/sign-in",
        "/signin": "/sign-in",
        "/sitemap": "/site-map",
      }).map(([source, destination]) => ({ source, destination, permanent: true })),
      // Rescue-era sections, deleted: send old links and bookmarks somewhere
      // useful instead of a 404.
      ...["donate", "foster", "volunteer", "events"].flatMap((section) => [
        { source: `/${section}`, destination: "/adopt", permanent: true },
        { source: `/${section}/:path*`, destination: "/adopt", permanent: true },
      ]),
      ...["fosters", "volunteers", "events"].map((section) => ({
        source: `/admin/${section}/:path*`,
        destination: "/admin",
        permanent: false,
      })),
    ];
  },
  experimental: {
    serverActions: {
      bodySizeLimit: "2mb",
    },
  },
};

export default nextConfig;
