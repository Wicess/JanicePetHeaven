import type { MetadataRoute } from "next";

export default function robots(): MetadataRoute.Robots {
  const siteUrl =
    process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000";

  return {
    rules: [
      {
        userAgent: "*",
        allow: ["/"],
        disallow: [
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
        ],
      },
    ],
    sitemap: `${siteUrl}/sitemap.xml`,
  };
}
