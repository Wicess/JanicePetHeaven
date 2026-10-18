import Link from "next/link";
import Image from "next/image";
import type { Metadata } from "next";
import { ArrowRight, Rss } from "lucide-react";
import { db } from "@/lib/db";
import { BlogPostCard } from "@/components/marketing/blog-post-card";

export async function generateMetadata(): Promise<Metadata> {
  /* An empty journal is a thin page; it stays out of the index until the
     first post is published, then indexes itself. The evergreen buyer
     guides live at /guides. */
  const published = await db.blogPost.count({ where: { status: "PUBLISHED" } });
  return {
    title: "Journal: French Bulldog, Cavapoo & Poodle news and stories",
    description:
      "News, litter announcements and stories from our French Bulldog, Cavapoo and Poodle breeding program. For buying advice, see our puppy guides.",
    alternates: { canonical: "/blog" },
    ...(published === 0 ? { robots: { index: false, follow: true } } : {}),
  };
}

export const dynamic = "force-dynamic";

export default async function BlogIndexPage() {
  const [posts, categories] = await Promise.all([
    db.blogPost.findMany({
      where: { status: "PUBLISHED" },
      include: { category: true },
      orderBy: { publishedAt: "desc" },
    }),
    db.blogCategory.findMany({
      orderBy: { name: "asc" },
      include: {
        _count: {
          select: { posts: { where: { status: "PUBLISHED" } } },
        },
      },
    }),
  ]);

  const [featured, ...rest] = posts;

  return (
    <main className="grain flex-1">
      <header className="border-b border-ink/10">
        <div className="container py-12 md:py-16">
          <div className="flex flex-wrap items-end justify-between gap-6">
            <div>
              <span className="text-xs uppercase tracking-[0.18em] text-ink-muted">
                Journal
              </span>
              <h1 className="mt-3 max-w-3xl font-display text-5xl leading-[0.95] tracking-tight md:text-7xl">
                Reading for the road{" "}
                <em className="italic text-terracotta">home.</em>
              </h1>
              <p className="mt-5 max-w-2xl text-ink-muted">
                Practical guides, training notes and puppy-care advice.
                Written by the people who raise our puppies.
              </p>
            </div>
            <Link
              href="/feed.xml"
              className="inline-flex items-center gap-2 rounded-full border border-ink/10 bg-cream-50 px-4 py-2 text-sm text-ink-muted transition hover:border-ink/30 hover:text-ink"
            >
              <Rss className="h-4 w-4" />
              RSS feed
            </Link>
          </div>
        </div>
      </header>

      {posts.length === 0 ? (
        <div className="container py-20">
          <div className="rounded-3xl border border-dashed border-ink/15 bg-cream-50 p-12 text-center text-sm text-ink-muted">
            No published posts yet. Check back soon.
          </div>
        </div>
      ) : (
        <>
          {featured ? (
            <section className="container py-12 md:py-16">
              <Link
                href={`/blog/${featured.slug}`}
                className="group relative grid overflow-hidden rounded-[2.5rem] border border-ink/10 bg-cream-50 lg:grid-cols-[1.2fr_1fr]"
              >
                <div className="relative aspect-[16/10] bg-cream-200 lg:aspect-auto">
                  {featured.coverImage ? (
                    <Image
                      src={featured.coverImage}
                      alt={featured.title}
                      fill
                      sizes="(max-width: 1024px) 100vw, 60vw"
                      className="object-cover transition-transform duration-700 ease-out group-hover:scale-105"
                    />
                  ) : null}
                </div>
                <div className="flex flex-col gap-5 p-8 md:p-10">
                  <span className="inline-flex w-fit rounded-full bg-cream-100 px-3 py-1 text-xs uppercase tracking-[0.18em] text-ink-muted">
                    Featured · {featured.category?.name ?? "Journal"}
                  </span>
                  <h2 className="font-display text-4xl leading-tight tracking-tight md:text-5xl">
                    {featured.title}
                  </h2>
                  {featured.excerpt ? (
                    <p className="text-ink-muted">{featured.excerpt}</p>
                  ) : null}
                  <p className="mt-auto text-xs text-ink-muted">
                    {featured.readingTimeMin ?? 4} min read
                    {featured.publishedAt
                      ? ` · ${new Intl.DateTimeFormat("en-US", {
                          month: "short",
                          day: "numeric",
                          year: "numeric",
                        }).format(featured.publishedAt)}`
                      : ""}
                  </p>
                  <span className="inline-flex items-center gap-1 text-sm font-medium text-ink underline-offset-4 group-hover:underline">
                    Read the article <ArrowRight className="h-4 w-4" />
                  </span>
                </div>
              </Link>
            </section>
          ) : null}

          <section className="container pb-20">
            <nav
              aria-label="Blog categories"
              className="flex flex-wrap items-center gap-2"
            >
              <Link href="/blog" className={cls(true)}>
                All posts
              </Link>
              {categories.map((c) => (
                <Link
                  key={c.id}
                  href={`/blog/category/${c.slug}`}
                  className={cls(false)}
                >
                  {c.name}
                  <span className="ml-1.5 text-[11px] opacity-70">
                    {c._count.posts}
                  </span>
                </Link>
              ))}
            </nav>

            <ul className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {rest.map((p) => (
                <li key={p.id}>
                  <BlogPostCard
                    post={{
                      slug: p.slug,
                      title: p.title,
                      excerpt: p.excerpt,
                      coverImage: p.coverImage,
                      readingTimeMin: p.readingTimeMin,
                      publishedAt: p.publishedAt,
                      category: p.category
                        ? { name: p.category.name, slug: p.category.slug }
                        : null,
                    }}
                  />
                </li>
              ))}
            </ul>
          </section>
        </>
      )}
    </main>
  );
}

function cls(active: boolean) {
  return [
    "inline-flex items-center rounded-full border px-4 py-2 text-sm font-medium transition",
    active
      ? "border-ink bg-ink text-cream-50"
      : "border-ink/10 bg-cream-50 text-ink hover:border-ink/40",
  ].join(" ");
}
