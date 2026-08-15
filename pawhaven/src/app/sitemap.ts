import type { MetadataRoute } from "next";
import { db } from "@/lib/db";
import { BREED_PROGRAMS } from "@/lib/breed-programs";

/**
 * Rebuilt hourly rather than on every request.
 *
 * The sitemap runs five database queries, which made it the slowest route on
 * the site (~640ms in production against ~30ms for real pages). Crawlers fetch
 * it infrequently and a new puppy appearing up to an hour later costs nothing,
 * so paying that on every hit was pure waste.
 */
export const revalidate = 3600;

const STATIC_PATHS = [
  "",
  "/adopt",
  "/breeds",
  "/adoption-process",
  "/shop",
  "/blog",
  "/events",
  "/about",
  "/team",
  "/contact",
  "/faq",
  "/donate",
  "/foster",
  "/volunteer",
  "/privacy",
  "/terms",
  "/accessibility",
];

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const siteUrl =
    process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000";

  const [pets, posts, products, blogCats, events] = await Promise.all([
    db.pet.findMany({
      where: { status: { not: "ARCHIVED" } },
      select: { slug: true, updatedAt: true },
    }),
    db.blogPost.findMany({
      where: { status: "PUBLISHED" },
      select: { slug: true, updatedAt: true },
    }),
    db.product.findMany({
      where: { isActive: true },
      select: { slug: true, updatedAt: true },
    }),
    db.blogCategory.findMany({ select: { slug: true } }),
    db.event.findMany({
      where: { isPublished: true },
      select: { slug: true, updatedAt: true },
    }),
  ]);

  const now = new Date();

  return [
    ...STATIC_PATHS.map((p) => ({
      url: `${siteUrl}${p}`,
      lastModified: now,
      priority: p === "" ? 1 : p === "/adopt" ? 0.9 : 0.7,
    })),
    // Breed hubs rank for the highest-intent queries, so they sit just under
    // the homepage rather than with the boilerplate pages.
    ...BREED_PROGRAMS.map((b) => ({
      url: `${siteUrl}/breeds/${b.slug}`,
      lastModified: now,
      priority: 0.9,
    })),
    ...pets.map((p) => ({
      url: `${siteUrl}/adopt/${p.slug}`,
      lastModified: p.updatedAt,
      priority: 0.8,
    })),
    ...posts.map((p) => ({
      url: `${siteUrl}/blog/${p.slug}`,
      lastModified: p.updatedAt,
      priority: 0.6,
    })),
    ...blogCats.map((c) => ({
      url: `${siteUrl}/blog/category/${c.slug}`,
      lastModified: now,
      priority: 0.5,
    })),
    ...products.map((p) => ({
      url: `${siteUrl}/shop/${p.slug}`,
      lastModified: p.updatedAt,
      priority: 0.6,
    })),
    ...events.map((e) => ({
      url: `${siteUrl}/events/${e.slug}`,
      lastModified: e.updatedAt,
      priority: 0.6,
    })),
  ];
}
