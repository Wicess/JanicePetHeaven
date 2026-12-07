import Link from "next/link";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { ChevronLeft } from "lucide-react";
import { db } from "@/lib/db";
import { BlogPostCard } from "@/components/marketing/blog-post-card";
import { blogCategoryMeta } from "@/lib/blog-seo";

// Cached and rebuilt at most every 5 minutes; admin edits revalidate it at once.
export const revalidate = 300;
// Empty list: each page is built on its first visit, then served from cache.
export async function generateStaticParams() {
  return [];
}

interface PageProps {
  params: Promise<{ slug: string }>;
}

export async function generateMetadata({
  params,
}: PageProps): Promise<Metadata> {
  const { slug } = await params;
  const cat = await db.blogCategory.findUnique({ where: { slug } });
  if (!cat) return { title: "Category not found" };
  const meta = blogCategoryMeta(cat);
  return {
    title: { absolute: meta.title },
    description: meta.description,
    alternates: { canonical: `/blog/category/${slug}` },
  };
}

export default async function BlogCategoryPage({ params }: PageProps) {
  const { slug } = await params;
  const cat = await db.blogCategory.findUnique({
    where: { slug },
    include: {
      posts: {
        where: { status: "PUBLISHED" },
        include: { category: true },
        orderBy: { publishedAt: "desc" },
      },
    },
  });
  if (!cat) notFound();

  const allCategories = await db.blogCategory.findMany({
    orderBy: { name: "asc" },
    include: {
      _count: {
        select: { posts: { where: { status: "PUBLISHED" } } },
      },
    },
  });

  return (
    <main className="grain flex-1">
      <header className="border-b border-ink/10">
        <div className="container py-12 md:py-16">
          <Link
            href="/blog"
            className="inline-flex items-center gap-1 text-sm text-ink-muted transition hover:text-ink"
          >
            <ChevronLeft className="h-4 w-4" />
            All posts
          </Link>
          <span className="mt-6 inline-block text-xs uppercase tracking-[0.18em] text-ink-muted">
            Category
          </span>
          <h1 className="mt-3 font-display text-5xl leading-[0.95] tracking-tight md:text-7xl">
            {cat.name}
          </h1>
          {cat.description ? (
            <p className="mt-5 max-w-2xl text-ink-muted">{cat.description}</p>
          ) : null}
          <p className="mt-6 text-sm text-ink-muted">
            {cat.posts.length} post{cat.posts.length === 1 ? "" : "s"}
          </p>
        </div>
      </header>

      <section className="container py-10 md:py-14">
        <nav
          aria-label="Blog categories"
          className="flex flex-wrap items-center gap-2"
        >
          <Link href="/blog" className={cls(false)}>
            All posts
          </Link>
          {allCategories.map((c) => (
            <Link
              key={c.id}
              href={`/blog/category/${c.slug}`}
              className={cls(c.slug === cat.slug)}
            >
              {c.name}
              <span className="ml-1.5 text-[11px] opacity-70">
                {c._count.posts}
              </span>
            </Link>
          ))}
        </nav>

        {cat.posts.length === 0 ? (
          <p className="mt-12 rounded-3xl border border-dashed border-ink/15 bg-cream-50 p-10 text-center text-sm text-ink-muted">
            Nothing in this category yet — check back soon.
          </p>
        ) : (
          <ul className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {cat.posts.map((p) => (
              <li key={p.id}>
                <BlogPostCard
                  post={{
                    slug: p.slug,
                    title: p.title,
                    excerpt: p.excerpt,
                    coverImage: p.coverImage,
                    readingTimeMin: p.readingTimeMin,
                    publishedAt: p.publishedAt,
                    category: { name: cat.name, slug: cat.slug },
                  }}
                />
              </li>
            ))}
          </ul>
        )}
      </section>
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
