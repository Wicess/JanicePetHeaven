import { db } from "@/lib/db";
import { BREED_PROGRAMS } from "@/lib/breed-programs";
import { refreshBreedPrograms } from "@/lib/breed-programs-store";
import { DELIVERY_STATES } from "@/lib/locations";
import { GUIDES } from "@/lib/guides";
import { SITE } from "@/lib/seo";
import { petPath } from "@/lib/pet-path";

/**
 * Every public, indexable URL on the site — the one list behind
 * /sitemap.xml (search engines), /urls.txt (plain list, one per line) and
 * /site-map (the human-readable page). Built from the database on demand, so
 * a puppy, post or product added in the admin appears in all three without
 * anyone editing a file.
 *
 * Only indexable pages belong here. Private paths (admin, account, cart,
 * checkout, the info-pack request form) are blocked in robots.ts, and a
 * sitemap that lists noindex URLs sends Search Console contradictory signals.
 */

export type SiteSection =
  | "Main pages"
  | "Breeds"
  | "Puppies for sale"
  | "Puppies gone home"
  | "Delivery by state"
  | "Buyer guides"
  | "Journal"
  | "Shop"
  | "Legal";

export interface SiteUrl {
  /** Absolute URL. */
  url: string;
  /** Root-relative path, for on-site links. */
  path: string;
  title: string;
  section: SiteSection;
  priority: number;
  changeFrequency?: "daily" | "weekly" | "monthly" | "yearly";
  lastModified?: Date;
  /** Absolute image URLs (puppy and product photos) for the image sitemap. */
  images?: string[];
}

/**
 * When the hand-written pages (about, FAQ, terms…) last changed. Bump it when
 * one of them is edited: a lastmod that never moves tells crawlers nothing,
 * and one that moves without a change teaches them to ignore it.
 */
const STATIC_CONTENT_UPDATED = new Date("2026-12-04T00:00:00Z");

const STATIC_PAGES: {
  path: string;
  title: string;
  section: SiteSection;
  priority: number;
  catalogue?: boolean;
}[] = [
  { path: "", title: "Home", section: "Main pages", priority: 1, catalogue: true },
  { path: "/adopt", title: "All puppies for sale", section: "Main pages", priority: 0.9, catalogue: true },
  { path: "/apply", title: "Reserve a puppy", section: "Main pages", priority: 0.7, catalogue: true },
  { path: "/breeds", title: "Our breeds", section: "Main pages", priority: 0.8, catalogue: true },
  { path: "/puppies-for-sale", title: "Puppies for sale by state", section: "Main pages", priority: 0.8, catalogue: true },
  { path: "/christmas-puppies-for-sale", title: "Christmas puppies for sale", section: "Main pages", priority: 0.7, catalogue: true },
  { path: "/guides", title: "Buyer guides", section: "Main pages", priority: 0.7 },
  { path: "/adoption-process", title: "How buying a puppy works", section: "Main pages", priority: 0.6 },
  { path: "/faq", title: "FAQ & health guarantee", section: "Main pages", priority: 0.6 },
  { path: "/about", title: "About us", section: "Main pages", priority: 0.5 },
  { path: "/contact", title: "Contact", section: "Main pages", priority: 0.5 },
  { path: "/shop", title: "Shop", section: "Shop", priority: 0.3 },
  { path: "/terms", title: "Terms & conditions", section: "Legal", priority: 0.1 },
  { path: "/privacy", title: "Privacy policy", section: "Legal", priority: 0.1 },
  { path: "/accessibility", title: "Accessibility", section: "Legal", priority: 0.1 },
  { path: "/site-map", title: "Site map", section: "Legal", priority: 0.1 },
];

export async function getSiteUrls(): Promise<SiteUrl[]> {
  // Route handlers (sitemap, urls.txt) skip the layout that normally refreshes.
  await refreshBreedPrograms();
  const base = SITE.url;
  const abs = (path: string) => `${base}${path}`;
  const img = (url: string) => (url.startsWith("http") ? url : abs(url));

  const [pets, posts, blogCats, products, productCats] = await Promise.all([
    db.pet.findMany({
      where: { status: { not: "ARCHIVED" } },
      select: {
        slug: true,
        name: true,
        breedPrimary: true,
        color: true,
        status: true,
        updatedAt: true,
        media: {
          where: { type: "PHOTO" },
          orderBy: [{ isPrimary: "desc" }, { sortOrder: "asc" }],
          select: { url: true },
          take: 5,
        },
      },
      orderBy: { name: "asc" },
    }),
    db.blogPost.findMany({
      where: { status: "PUBLISHED" },
      select: { slug: true, title: true, updatedAt: true, categoryId: true },
      orderBy: { updatedAt: "desc" },
    }),
    db.blogCategory.findMany({ select: { id: true, slug: true, name: true } }),
    db.product.findMany({
      where: { isActive: true },
      select: { slug: true, name: true, updatedAt: true, images: true },
      orderBy: { name: "asc" },
    }),
    db.productCategory.findMany({ select: { slug: true, name: true } }),
  ]);

  /* Catalogue pages change when a puppy does, so they take the newest
     puppy's timestamp. Stamping every URL with "now" on each crawl teaches
     Google to ignore lastmod entirely. */
  const catalogueUpdated = pets.reduce<Date | undefined>(
    (latest, p) => (!latest || p.updatedAt > latest ? p.updatedAt : latest),
    undefined,
  );

  const urls: SiteUrl[] = [];

  for (const page of STATIC_PAGES) {
    urls.push({
      url: abs(page.path),
      path: page.path || "/",
      title: page.title,
      section: page.section,
      priority: page.priority,
      changeFrequency: page.catalogue ? "daily" : "monthly",
      lastModified: page.catalogue ? catalogueUpdated : STATIC_CONTENT_UPDATED,
    });
  }

  // Breed hubs rank for the highest-intent queries.
  for (const b of BREED_PROGRAMS) {
    urls.push({
      url: abs(`/breeds/${b.slug}`),
      path: `/breeds/${b.slug}`,
      title: `${b.breed} puppies for sale`,
      section: "Breeds",
      priority: 0.9,
      changeFrequency: "daily",
      lastModified: catalogueUpdated,
    });
  }

  // Sold puppies stay listed (their pages still rank and link to the breed),
  // below the ones a buyer can actually reserve.
  for (const p of pets) {
    const sold = p.status === "ADOPTED";
    urls.push({
      url: abs(petPath(p)),
      path: petPath(p),
      title: `${p.name} — ${p.breedPrimary ?? "puppy"}`,
      section: sold ? "Puppies gone home" : "Puppies for sale",
      priority: sold ? 0.3 : 0.8,
      changeFrequency: sold ? "monthly" : "weekly",
      lastModified: p.updatedAt,
      images: p.media.map((m) => img(m.url)),
    });
  }

  for (const st of DELIVERY_STATES) {
    urls.push({
      url: abs(`/puppies-for-sale/${st.slug}`),
      path: `/puppies-for-sale/${st.slug}`,
      title: `Puppies for sale in ${st.name}`,
      section: "Delivery by state",
      priority: 0.8,
      changeFrequency: "weekly",
      lastModified: catalogueUpdated,
    });
  }

  for (const g of GUIDES) {
    urls.push({
      url: abs(`/guides/${g.slug}`),
      path: `/guides/${g.slug}`,
      title: g.question,
      section: "Buyer guides",
      priority: 0.7,
      changeFrequency: "monthly",
      lastModified: new Date(g.updated),
    });
  }

  // The journal and its categories only once there are posts: empty, they
  // are noindex and thin.
  if (posts.length) {
    urls.push({
      url: abs("/blog"),
      path: "/blog",
      title: "Journal",
      section: "Journal",
      priority: 0.5,
      changeFrequency: "weekly",
      lastModified: posts[0]?.updatedAt,
    });
    for (const post of posts) {
      urls.push({
        url: abs(`/blog/${post.slug}`),
        path: `/blog/${post.slug}`,
        title: post.title,
        section: "Journal",
        priority: 0.6,
        changeFrequency: "monthly",
        lastModified: post.updatedAt,
      });
    }
    for (const c of blogCats) {
      urls.push({
        url: abs(`/blog/category/${c.slug}`),
        path: `/blog/category/${c.slug}`,
        title: `Journal: ${c.name}`,
        section: "Journal",
        priority: 0.4,
        changeFrequency: "weekly",
        // The newest post in the category (posts are sorted newest first).
        lastModified: posts.find((p) => p.categoryId === c.id)?.updatedAt,
      });
    }
  }

  if (products.length) {
    for (const c of productCats) {
      urls.push({
        url: abs(`/shop/category/${c.slug}`),
        path: `/shop/category/${c.slug}`,
        title: `Shop: ${c.name}`,
        section: "Shop",
        priority: 0.3,
        changeFrequency: "weekly",
      });
    }
    for (const prod of products) {
      urls.push({
        url: abs(`/shop/${prod.slug}`),
        path: `/shop/${prod.slug}`,
        title: prod.name,
        section: "Shop",
        priority: 0.5,
        changeFrequency: "weekly",
        lastModified: prod.updatedAt,
        images: (prod.images ?? []).slice(0, 5).map(img),
      });
    }
  }

  return urls;
}
