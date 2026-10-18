import Link from "next/link";
import Image from "next/image";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { ChevronLeft, Calendar, Clock } from "lucide-react";
import { db } from "@/lib/db";
import { MarkdownContent } from "@/components/marketing/markdown-content";
import { BlogPostCard } from "@/components/marketing/blog-post-card";
import { NewsletterForm } from "@/components/layout/newsletter-form";
import { ShareButtons } from "@/components/marketing/share-buttons";

export const dynamic = "force-dynamic";

interface PageProps {
  params: Promise<{ slug: string }>;
}

export async function generateMetadata({
  params,
}: PageProps): Promise<Metadata> {
  const { slug } = await params;
  const post = await db.blogPost.findUnique({
    where: { slug },
    select: { title: true, excerpt: true, status: true },
  });
  if (!post || post.status !== "PUBLISHED") {
    return { title: "Post not found" };
  }
  return {
    title: post.title,
    description: post.excerpt ?? undefined,
    alternates: { canonical: `/blog/${slug}` },
    openGraph: {
      title: post.title,
      description: post.excerpt ?? undefined,
      url: `/blog/${slug}`,
      type: "article",
    },
  };
}

export default async function BlogPostPage({ params }: PageProps) {
  const { slug } = await params;
  const post = await db.blogPost.findUnique({
    where: { slug },
    include: { category: true, author: true },
  });
  if (!post || post.status !== "PUBLISHED") notFound();

  const related = await db.blogPost.findMany({
    where: {
      status: "PUBLISHED",
      id: { not: post.id },
      ...(post.categoryId ? { categoryId: post.categoryId } : {}),
    },
    include: { category: true },
    orderBy: { publishedAt: "desc" },
    take: 3,
  });

  const siteUrl =
    process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000";

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "Article",
    headline: post.title,
    description: post.excerpt ?? undefined,
    image: post.coverImage ?? undefined,
    datePublished: post.publishedAt?.toISOString(),
    dateModified: post.updatedAt.toISOString(),
    author: {
      "@type": post.author ? "Person" : "Organization",
      name: post.author?.name ?? "PetBuddyHub",
    },
    // Points at the site-wide Organization node so engines join the article
    // to the same entity (with its logo, address and licence).
    publisher: {
      "@type": "Organization",
      "@id": `${siteUrl}/#organization`,
      name: "PetBuddyHub",
      logo: { "@type": "ImageObject", url: `${siteUrl}/apple-icon` },
    },
    mainEntityOfPage: `${siteUrl}/blog/${post.slug}`,
  };

  return (
    <main className="grain flex-1">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />

      <nav aria-label="Breadcrumb" className="container pt-8">
        <Link
          href={
            post.category
              ? `/blog/category/${post.category.slug}`
              : "/blog"
          }
          className="inline-flex items-center gap-1 text-sm text-ink-muted transition hover:text-ink"
        >
          <ChevronLeft className="h-4 w-4" />
          {post.category ? post.category.name : "All posts"}
        </Link>
      </nav>

      <header className="container py-10 md:py-14">
        <div className="mx-auto max-w-3xl">
          {post.category ? (
            <Link
              href={`/blog/category/${post.category.slug}`}
              className="inline-flex rounded-full bg-cream-200 px-3 py-1 text-xs uppercase tracking-[0.18em] text-ink-muted hover:text-ink"
            >
              {post.category.name}
            </Link>
          ) : null}
          <h1 className="mt-6 font-display text-5xl leading-[1] tracking-tight md:text-7xl">
            {post.title}
          </h1>
          {post.excerpt ? (
            <p className="mt-6 text-xl leading-relaxed text-ink-muted">
              {post.excerpt}
            </p>
          ) : null}

          <div className="mt-8 flex flex-wrap items-center gap-5 text-sm text-ink-muted">
            <span className="inline-flex items-center gap-2">
              <Clock className="h-4 w-4" />
              {post.readingTimeMin ?? 4} min read
            </span>
            {post.publishedAt ? (
              <span className="inline-flex items-center gap-2">
                <Calendar className="h-4 w-4" />
                {new Intl.DateTimeFormat("en-US", {
                  month: "long",
                  day: "numeric",
                  year: "numeric",
                }).format(post.publishedAt)}
              </span>
            ) : null}
            {post.author?.name ? <span>by {post.author.name}</span> : null}
          </div>
        </div>
      </header>

      {post.coverImage ? (
        <div className="container">
          <div className="relative mx-auto aspect-[16/9] max-w-5xl overflow-hidden rounded-[2.5rem] bg-cream-200 shadow-[0_30px_60px_-30px_rgba(17,17,15,0.25)]">
            <Image
              src={post.coverImage}
              alt={post.title}
              fill
              priority
              sizes="(max-width: 1024px) 100vw, 1024px"
              className="object-cover"
            />
          </div>
        </div>
      ) : null}

      <article className="container py-12 md:py-16">
        <div className="mx-auto max-w-3xl">
          <MarkdownContent source={post.contentMdx} />

          <aside className="mt-16 rounded-[2rem] border border-ink/10 bg-cream-50 p-8 md:p-10">
            <p className="text-xs uppercase tracking-[0.18em] text-ink-muted">
              Stay in the loop
            </p>
            <h2 className="mt-3 font-display text-3xl leading-tight tracking-tight">
              More like this, in your inbox.
            </h2>
            <p className="mt-2 max-w-md text-sm text-ink-muted">
              A short note every couple of weeks — new litters, puppy-care
              tips and news from the kennel.
            </p>
            <div className="mt-5 max-w-md">
              <NewsletterForm />
            </div>
          </aside>

          <div className="mt-12 flex items-center justify-between border-t border-ink/10 pt-6 text-sm">
            <Link
              href="/blog"
              className="text-ink-muted underline-offset-4 hover:text-ink hover:underline"
            >
              ← All posts
            </Link>
            <ShareButtons
              title={post.title}
              slug={`/blog/${post.slug}`}
            />
          </div>
        </div>
      </article>

      {related.length > 0 ? (
        <section className="border-t border-ink/10 bg-cream-50/60">
          <div className="container py-16 md:py-20">
            <h2 className="font-display text-3xl tracking-tight">
              Keep reading
            </h2>
            <ul className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {related.map((p) => (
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
          </div>
        </section>
      ) : null}
    </main>
  );
}
