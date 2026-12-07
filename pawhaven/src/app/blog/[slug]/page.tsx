import Link from "next/link";
import Image from "next/image";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import {
  Calendar,
  ChevronLeft,
  Clock,
  Hash,
  Heart,
  Mail,
  MessageCircle,
} from "lucide-react";
import { db } from "@/lib/db";
import { Avatar } from "@/components/ui/avatar";
import { BlogBody } from "@/components/marketing/blog-body";
import { StoryFeedCard } from "@/components/marketing/story-feed-card";
import { NewsletterForm } from "@/components/layout/newsletter-form";
import { ShareButtons } from "@/components/marketing/share-buttons";
import { AuthorRailCard } from "@/components/marketing/author-rail-card";
import { blogMeta } from "@/lib/blog-seo";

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
  const post = await db.blogPost.findUnique({
    where: { slug },
    select: { title: true, excerpt: true, status: true },
  });
  if (!post || post.status !== "PUBLISHED") {
    return { title: "Post not found" };
  }
  const meta = blogMeta({ slug, title: post.title, excerpt: post.excerpt });
  return {
    title: { absolute: meta.title },
    description: meta.description,
    alternates: { canonical: `/blog/${slug}` },
    twitter: { title: meta.title, description: meta.description },
    openGraph: {
      title: meta.title,
      description: meta.description,
      url: `/blog/${slug}`,
      type: "article",
    },
  };
}

export default async function StoryDetailPage({ params }: PageProps) {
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
    include: { category: true, author: true },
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
      name: post.author?.name ?? "Janice Pet Heaven",
    },
    // Points at the site-wide Organization node so engines join the article
    // to the same entity (with its logo, address and licence).
    publisher: {
      "@type": "Organization",
      "@id": `${siteUrl}/#organization`,
      name: "Janice Pet Heaven",
      logo: { "@type": "ImageObject", url: `${siteUrl}/brand/janicepetheaven-logo.png` },
    },
    mainEntityOfPage: `${siteUrl}/blog/${post.slug}`,
  };

  const authorName = post.author?.name ?? "Janice Pet Heaven";
  const handle = `@${authorName.toLowerCase().replace(/[^a-z0-9]+/g, "")}`;

  return (
    <main className="grain flex-1 bg-cream-100">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />

      {/* Sticky breadcrumb bar */}
      <div className="sticky top-16 z-30 border-b border-ink/10 bg-cream-50/85 backdrop-blur md:top-20">
        <div className="container flex h-12 items-center justify-between gap-4">
          <Link
            href={
              post.category
                ? `/blog/category/${post.category.slug}`
                : "/blog"
            }
            className="group inline-flex items-center gap-1.5 text-sm text-ink-muted transition hover:text-ink"
          >
            <ChevronLeft className="h-4 w-4 transition-transform duration-300 group-hover:-translate-x-0.5" />
            {post.category ? post.category.name : "All stories"}
          </Link>
          <div className="hidden items-center gap-3 text-xs text-ink-muted sm:flex">
            <span className="inline-flex items-center gap-1.5">
              <Clock className="h-3.5 w-3.5" />
              {post.readingTimeMin ?? 4} min
            </span>
            {post.publishedAt ? (
              <>
                <span className="text-ink-muted/40">·</span>
                <span className="inline-flex items-center gap-1.5">
                  <Calendar className="h-3.5 w-3.5" />
                  {new Intl.DateTimeFormat("en-US", {
                    month: "short",
                    day: "numeric",
                    year: "numeric",
                  }).format(post.publishedAt)}
                </span>
              </>
            ) : null}
          </div>
        </div>
      </div>

      {/* 3-column shell */}
      <div className="container grid gap-8 py-10 lg:grid-cols-[260px_minmax(0,1fr)_280px] lg:gap-10 lg:py-14 xl:grid-cols-[280px_minmax(0,1fr)_320px]">
        {/* ── LEFT — author rail ── */}
        <aside className="hidden lg:block">
          <div className="sticky top-32">
            <AuthorRailCard
              author={
                post.author
                  ? {
                      name: post.author.name,
                      image: post.author.image,
                      role: "Editor",
                    }
                  : null
              }
              publishedAt={post.publishedAt}
              readingTimeMin={post.readingTimeMin}
              shareTitle={post.title}
              shareSlug={`/blog/${post.slug}`}
              backHref={
                post.category
                  ? `/blog/category/${post.category.slug}`
                  : "/blog"
              }
              backLabel={post.category ? post.category.name : "All stories"}
            />
          </div>
        </aside>

        {/* ── CENTER — article ── */}
        <article className="min-w-0">
          {/* Header */}
          <header>
            {post.category ? (
              <Link
                href={`/blog/category/${post.category.slug}`}
                className="inline-flex items-center gap-1.5 rounded-full bg-terracotta/[0.08] px-3 py-1 font-mono text-[10px] uppercase tracking-[0.2em] text-terracotta-dark transition hover:bg-terracotta/[0.15]"
              >
                <Hash className="h-3 w-3" />
                {post.category.name}
              </Link>
            ) : null}

            <h1 className="mt-5 font-serif text-4xl leading-[1.05] tracking-tight md:text-6xl lg:text-[4rem]">
              {post.title}
            </h1>

            {post.excerpt ? (
              <p className="mt-5 text-lg leading-relaxed text-ink-muted md:text-xl">
                {post.excerpt}
              </p>
            ) : null}

            {/* Author + meta inline (mobile-friendly mirror of left rail) */}
            <div className="mt-7 flex items-center gap-3 border-y border-ink/10 py-4 lg:hidden">
              <Avatar
                size="md"
                name={authorName}
                src={post.author?.image ?? undefined}
              />
              <div className="min-w-0 flex-1">
                <div className="flex flex-wrap items-baseline gap-x-1.5">
                  <span className="font-medium text-ink">{authorName}</span>
                  <span className="text-sm text-ink-muted">{handle}</span>
                </div>
                <p className="text-xs text-ink-muted">
                  {post.readingTimeMin ?? 4} min read
                  {post.publishedAt
                    ? ` · ${new Intl.DateTimeFormat("en-US", {
                        month: "short",
                        day: "numeric",
                        year: "numeric",
                      }).format(post.publishedAt)}`
                    : ""}
                </p>
              </div>
              <ShareButtons
                title={post.title}
                slug={`/blog/${post.slug}`}
              />
            </div>
          </header>

          {/* Cover image — embedded, not full-bleed */}
          {post.coverImage ? (
            <div className="mt-8 overflow-hidden rounded-2xl border border-ink/10 bg-cream-200">
              <div className="relative aspect-[16/9]">
                <Image
                  src={post.coverImage}
                  alt={post.title}
                  fill
                  priority
                  sizes="(max-width: 1024px) 100vw, 720px"
                  className="object-cover"
                />
              </div>
            </div>
          ) : null}

          {/* Body */}
          <div className="mt-10 [&>div>p:first-of-type::first-letter]:font-serif [&>div>p:first-of-type::first-letter]:float-left [&>div>p:first-of-type::first-letter]:mr-2 [&>div>p:first-of-type::first-letter]:text-[4rem] [&>div>p:first-of-type::first-letter]:leading-[0.9] [&>div>p:first-of-type::first-letter]:text-terracotta-dark">
            <BlogBody slug={post.slug} source={post.contentMdx} />
          </div>

          {/* Tag chips */}
          {post.tags && post.tags.length > 0 ? (
            <div className="mt-12 flex flex-wrap gap-2">
              {post.tags.map((t) => (
                <span
                  key={t}
                  className="inline-flex items-center gap-1 rounded-full border border-ink/10 bg-cream-50 px-2.5 py-1 text-xs text-ink-muted"
                >
                  <Hash className="h-3 w-3" />
                  {t}
                </span>
              ))}
            </div>
          ) : null}

          {/* Engagement bar — every action goes somewhere real */}
          <div className="mt-10 flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-ink/10 bg-cream-50 px-5 py-3">
            <div className="flex flex-wrap items-center gap-1">
              <ActionLink
                href={`/contact?subject=${encodeURIComponent(`Re: ${post.title}`)}`}
                icon={<MessageCircle className="h-4 w-4" />}
                label="Discuss"
              />
              <ActionLink
                href={`mailto:?subject=${encodeURIComponent(post.title)}&body=${encodeURIComponent(`${post.excerpt ?? ""}\n\n${siteUrl}/blog/${post.slug}`)}`}
                icon={<Mail className="h-4 w-4" />}
                label="Email this"
              />
              <ActionLink
                href="/adopt"
                icon={<Heart className="h-4 w-4" />}
                label="Meet our puppies"
              />
            </div>
            <ShareButtons title={post.title} slug={`/blog/${post.slug}`} />
          </div>

          {/* Newsletter inline */}
          <aside className="mt-10 rounded-2xl border border-ink/10 bg-terracotta/[0.06] p-7 md:p-9">
            <p className="font-mono text-[10px] uppercase tracking-[0.22em] text-terracotta-dark">
              Stay subscribed
            </p>
            <h2 className="mt-2 font-serif text-2xl leading-tight tracking-tight md:text-3xl">
              More stories like this — every couple of weeks.
            </h2>
            <p className="mt-2 max-w-md text-sm text-ink-muted">
              A short note every couple of weeks — new litters, puppy-care
              tips and news from the kennel.
            </p>
            <div className="mt-4 max-w-md">
              <NewsletterForm />
            </div>
          </aside>
        </article>

        {/* ── RIGHT — related stories rail ── */}
        <aside className="hidden lg:block">
          <div className="sticky top-32 flex flex-col gap-5">
            <div className="rounded-2xl border border-ink/10 bg-cream-50 p-5">
              <p className="font-mono text-[10px] uppercase tracking-[0.22em] text-ink-muted">
                Keep reading
              </p>
              {related.length > 0 ? (
                <ul className="mt-4 grid gap-4">
                  {related.map((p) => (
                    <li key={p.id} className="border-b border-ink/[0.06] pb-4 last:border-0 last:pb-0">
                      <Link
                        href={`/blog/${p.slug}`}
                        className="group block"
                      >
                        <p className="text-xs text-ink-muted">
                          {p.category?.name ?? "Story"} ·{" "}
                          {p.readingTimeMin ?? 4} min
                        </p>
                        <p className="mt-1 font-display text-sm leading-snug tracking-tight text-ink underline-offset-4 group-hover:underline">
                          {p.title}
                        </p>
                      </Link>
                    </li>
                  ))}
                </ul>
              ) : (
                <p className="mt-3 text-xs text-ink-muted">
                  Nothing related yet — check the{" "}
                  <Link
                    href="/blog"
                    className="text-ink underline-offset-4 hover:underline"
                  >
                    full feed
                  </Link>
                  .
                </p>
              )}
            </div>

            <Link
              href="/blog"
              className="group inline-flex items-center justify-between rounded-2xl border border-ink/10 bg-cream-50 px-5 py-4 text-sm transition hover:border-ink/30"
            >
              <span className="text-ink-muted group-hover:text-ink">
                Back to all stories
              </span>
              <ChevronLeft className="h-4 w-4 rotate-180 text-ink-muted transition-transform duration-300 group-hover:translate-x-0.5" />
            </Link>
          </div>
        </aside>
      </div>

      {/* Mobile-only related strip */}
      {related.length > 0 ? (
        <section className="border-t border-ink/10 bg-cream-50/60 lg:hidden">
          <div className="container py-12">
            <h2 className="font-display text-2xl tracking-tight">
              Keep reading
            </h2>
            <ul className="mt-6 grid gap-4">
              {related.map((p) => (
                <li key={p.id}>
                  <StoryFeedCard
                    story={{
                      slug: p.slug,
                      title: p.title,
                      excerpt: p.excerpt,
                      coverImage: p.coverImage,
                      readingTimeMin: p.readingTimeMin,
                      publishedAt: p.publishedAt,
                      category: p.category
                        ? { name: p.category.name, slug: p.category.slug }
                        : null,
                      author: p.author
                        ? {
                            name: p.author.name,
                            image: p.author.image,
                            role: "Contributor",
                          }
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

function ActionLink({
  href,
  icon,
  label,
}: {
  href: string;
  icon: React.ReactNode;
  label: string;
}) {
  const isExternal = href.startsWith("mailto:") || href.startsWith("http");
  return (
    <Link
      href={href}
      {...(isExternal ? { rel: "noreferrer noopener" } : null)}
      className="group/act inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-medium text-ink-muted transition hover:bg-ink/5 hover:text-ink"
    >
      <span className="transition-transform duration-300 group-hover/act:scale-110">
        {icon}
      </span>
      <span className="hidden sm:inline">{label}</span>
    </Link>
  );
}
