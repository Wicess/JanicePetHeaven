import Link from "next/link";
import type { Metadata } from "next";
import {
  CalendarClock,
  Clock,
  Compass,
  Hash,
  Mail,
  PenSquare,
  Rss,
  Sparkles,
  Users,
} from "lucide-react";
import { db } from "@/lib/db";
import { StoryFeedCard } from "@/components/marketing/story-feed-card";
import { NewsletterForm } from "@/components/layout/newsletter-form";
import { cn } from "@/lib/utils";

export async function generateMetadata(): Promise<Metadata> {
  /* An empty journal is a thin page; it stays out of the index until the
     first post is published, then indexes itself. The evergreen buyer
     guides live at /guides. */
  const published = await db.blogPost.count({ where: { status: "PUBLISHED" } });
  return {
    title: { absolute: "Puppy Blog: French Bulldog, Cavapoo & Poodle Advice" },
    description:
      "Advice for puppy buyers and new owners: breed comparisons, a first-week plan, buying from another state, Christmas puppies and keeping a Frenchie cool.",
    alternates: { canonical: "/blog" },
    ...(published === 0 ? { robots: { index: false, follow: true } } : {}),
  };
}

// Cached and rebuilt at most every 5 minutes; admin edits revalidate it at once.
export const revalidate = 300;

export default async function StoriesIndexPage() {
  const [posts, categories] = await Promise.all([
    db.blogPost.findMany({
      where: { status: "PUBLISHED" },
      include: { category: true, author: true },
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

  // Aggregate top tags across published posts
  const tagCounts = new Map<string, number>();
  for (const p of posts) {
    for (const t of p.tags ?? []) {
      tagCounts.set(t, (tagCounts.get(t) ?? 0) + 1);
    }
  }
  const topTags = Array.from(tagCounts.entries())
    .sort((a, b) => b[1] - a[1])
    .slice(0, 8);

  // Unique contributors derived from published posts
  const contributorMap = new Map<
    string,
    { id: string; name: string | null; image: string | null }
  >();
  for (const p of posts) {
    if (p.author && !contributorMap.has(p.author.id)) {
      contributorMap.set(p.author.id, {
        id: p.author.id,
        name: p.author.name,
        image: p.author.image,
      });
    }
  }
  const contributors = Array.from(contributorMap.values());

  // Most recent publish timestamp for the "updated" line
  const latestPublishedAt = posts[0]?.publishedAt ?? null;

  const [featured, ...rest] = posts;

  return (
    <main className="grain flex-1 bg-cream-100">
      {/* ───────── Publication masthead ───────── */}
      <section className="relative isolate overflow-hidden border-b border-ink/10 bg-gradient-to-b from-cream-50 via-cream-50 to-cream-100/60">
        {/* Layer 1 — soft warm vignette top-right (newspaper-paper feel) */}
        <div
          aria-hidden
          className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_top_right,rgba(226,114,91,0.06),transparent_55%)]"
        />
        {/* Layer 2 — fine paper grain (SVG noise, low opacity) */}
        <div
          aria-hidden
          className="pointer-events-none absolute inset-0 opacity-[0.035] [background-image:url('data:image/svg+xml,%3Csvg%20viewBox%3D%270%200%20240%20240%27%20xmlns%3D%27http%3A%2F%2Fwww.w3.org%2F2000%2Fsvg%27%3E%3Cfilter%20id%3D%27n%27%3E%3CfeTurbulence%20type%3D%27fractalNoise%27%20baseFrequency%3D%270.85%27%20numOctaves%3D%272%27%20stitchTiles%3D%27stitch%27%2F%3E%3C%2Ffilter%3E%3Crect%20width%3D%27100%25%27%20height%3D%27100%25%27%20filter%3D%27url%28%23n%29%27%2F%3E%3C%2Fsvg%3E')]"
        />
        {/* Layer 3 — quiet diagonal hatch for editorial structure */}
        <div
          aria-hidden
          className="pointer-events-none absolute inset-0 opacity-[0.025] [background-image:repeating-linear-gradient(135deg,#11110F_0,#11110F_1px,transparent_1px,transparent_14px)]"
        />
        {/* Layer 4 — bottom hairline gradient as a publication-rule accent */}
        <div
          aria-hidden
          className="pointer-events-none absolute inset-x-0 bottom-0 h-px bg-gradient-to-r from-transparent via-terracotta-dark/30 to-transparent"
        />

        <div className="container relative py-9 md:py-12">
          {/* TOP META STRIP */}
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-ink/10 pb-4 font-mono text-[10px] uppercase tracking-[0.22em] text-ink-muted">
            <span className="inline-flex items-center gap-2">
              <span className="inline-block h-px w-6 bg-terracotta-dark/70" />
              The Janice Pet Heaven Journal · Vol. 01
            </span>
            <span className="inline-flex items-center gap-1.5">
              <span className="relative flex h-1.5 w-1.5">
                <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-terracotta opacity-70" />
                <span className="relative inline-flex h-1.5 w-1.5 rounded-full bg-terracotta" />
              </span>
              {latestPublishedAt
                ? `Last update · ${formatRelative(latestPublishedAt)}`
                : "Live"}
            </span>
          </div>

          {/* HEADLINE BLOCK + RIGHT-SIDE CONTRIBUTORS */}
          <div className="mt-7 grid items-end gap-8 lg:grid-cols-[1.7fr_1fr] lg:gap-12">
            <div>
              <h1 className="font-serif text-[clamp(2.6rem,6.4vw,5.5rem)] leading-[0.96] tracking-tight">
                Reading for the road{" "}
                <em className="italic font-medium text-terracotta-dark">
                  home.
                </em>
              </h1>
              <p className="mt-5 max-w-2xl text-ink-muted">
                Practical guides, training notes and puppy-care advice.
                Written by the people who raise our puppies.
              </p>

              {/* Action row */}
              <div className="mt-6 flex flex-wrap items-center gap-2">
                <Link
                  href="#newsletter"
                  className="inline-flex items-center gap-2 rounded-full bg-ink px-5 py-2.5 text-xs font-bold uppercase tracking-[0.18em] text-cream-50 transition hover:bg-ink-soft"
                >
                  <Mail className="h-3.5 w-3.5" />
                  Subscribe to the journal
                </Link>
                <Link
                  href="/feed.xml"
                  className="inline-flex items-center gap-2 rounded-full border border-ink/20 bg-cream-50 px-4 py-2.5 text-xs font-bold uppercase tracking-[0.18em] text-ink transition hover:border-ink hover:bg-ink hover:text-cream-50"
                >
                  <Rss className="h-3.5 w-3.5" />
                  RSS
                </Link>
              </div>
            </div>

            {/* RIGHT — 2×2 stat grid. Hidden until there is a post: a row of
                zeros (and a "Weekly" cadence nobody has kept yet) reads as a
                dead journal, not an honest one. */}
            {posts.length > 0 ? (
            <dl className="grid grid-cols-2 divide-ink/[0.08] overflow-hidden rounded-2xl border border-ink/[0.08] bg-cream-50 sm:divide-x">
              <Stat
                icon={<Sparkles className="h-3.5 w-3.5" />}
                label="Stories"
                value={posts.length}
              />
              <Stat
                icon={<Hash className="h-3.5 w-3.5" />}
                label="Topics"
                value={categories.length}
              />
              <Stat
                icon={<Users className="h-3.5 w-3.5" />}
                label="Contributors"
                value={contributors.length}
                topDivider
              />
              <Stat
                icon={<CalendarClock className="h-3.5 w-3.5" />}
                label="Cadence"
                value="Weekly"
                topDivider
              />
            </dl>
            ) : null}
          </div>
        </div>
      </section>

      {/* ───────── 3-column feed layout ───────── */}
      {posts.length === 0 ? (
        <div className="container py-20">
          <div className="rounded-2xl border border-dashed border-ink/15 bg-cream-50 p-12 text-center text-sm text-ink-muted">
            No published stories yet. Check back soon.
          </div>
        </div>
      ) : (
        <div className="container grid gap-8 py-10 lg:grid-cols-[220px_minmax(0,1fr)_280px] lg:gap-10 lg:py-14 xl:grid-cols-[260px_minmax(0,1fr)_320px]">
          {/* ── LEFT RAIL — categories ── */}
          <aside className="hidden lg:block">
            <div className="sticky top-24">
              <CategoryRail
                categories={categories}
                totalCount={posts.length}
              />
            </div>
          </aside>

          {/* ── CENTER — feed ── */}
          <section id="stories-feed" className="min-w-0 scroll-mt-28">
            <FeedToolbar count={posts.length} />

            {/* Mobile-only categories scroller */}
            <nav
              aria-label="Categories"
              className="mt-5 flex gap-2 overflow-x-auto pb-2 [scrollbar-width:none] lg:hidden [&::-webkit-scrollbar]:hidden"
            >
              <CategoryPill href="/blog" active>
                All
              </CategoryPill>
              {categories.map((c) => (
                <CategoryPill key={c.id} href={`/blog/category/${c.slug}`}>
                  {c.name}
                  <span className="ml-1 text-[10px] opacity-60">
                    {c._count.posts}
                  </span>
                </CategoryPill>
              ))}
            </nav>

            <ul className="mt-5 grid gap-5">
              {featured ? (
                <li>
                  <StoryFeedCard
                    pinned
                    story={{
                      slug: featured.slug,
                      title: featured.title,
                      excerpt: featured.excerpt,
                      coverImage: featured.coverImage,
                      readingTimeMin: featured.readingTimeMin,
                      publishedAt: featured.publishedAt,
                      category: featured.category
                        ? {
                            name: featured.category.name,
                            slug: featured.category.slug,
                          }
                        : null,
                      author: featured.author
                        ? {
                            name: featured.author.name,
                            image: featured.author.image,
                            role: "Editor",
                          }
                        : null,
                    }}
                  />
                </li>
              ) : null}

              {rest.map((p) => (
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

            {/* Mobile-only inline newsletter (right rail is hidden < lg) */}
            <div
              id="newsletter"
              className="mt-8 scroll-mt-28 rounded-2xl border border-ink/10 bg-cream-50 p-5 lg:hidden"
            >
              <p className="font-mono text-[10px] uppercase tracking-[0.22em] text-ink-muted">
                Stay in the loop
              </p>
              <p className="mt-2 font-display text-base leading-tight tracking-tight">
                New stories, in your inbox.
              </p>
              <p className="mt-1.5 text-xs text-ink-muted">
                Every couple of weeks. Unsubscribe any time.
              </p>
              <div className="mt-3">
                <NewsletterForm />
              </div>
            </div>

            <p className="mt-8 border-t border-ink/10 pt-6 text-center text-xs text-ink-muted">
              You&apos;re all caught up.{" "}
              <Link
                href="/feed.xml"
                className="text-ink underline-offset-4 hover:underline"
              >
                Subscribe via RSS
              </Link>
              .
            </p>
          </section>

          {/* ── RIGHT RAIL — trends + newsletter ── */}
          <aside className="hidden lg:block">
            <div className="sticky top-24 flex flex-col gap-5">
              {topTags.length > 0 ? (
                <TrendingTags tags={topTags} />
              ) : null}
              <NewsletterRail />
              <AboutRail />
            </div>
          </aside>
        </div>
      )}
    </main>
  );
}

/* ─────────────────────  LEFT RAIL  ───────────────────── */

function CategoryRail({
  categories,
  totalCount,
}: {
  categories: { id: string; slug: string; name: string; _count: { posts: number } }[];
  totalCount: number;
}) {
  return (
    <nav aria-label="Categories" className="flex flex-col gap-1">
      <p className="mb-2 px-3 font-mono text-[10px] uppercase tracking-[0.22em] text-ink-muted">
        Browse
      </p>
      <RailLink href="/blog" icon={<Compass className="h-4 w-4" />} active>
        All stories
        <span className="ml-auto text-xs text-ink-muted">{totalCount}</span>
      </RailLink>
      {categories.map((c) => (
        <RailLink
          key={c.id}
          href={`/blog/category/${c.slug}`}
          icon={<Hash className="h-4 w-4" />}
        >
          {c.name}
          <span className="ml-auto text-xs text-ink-muted">
            {c._count.posts}
          </span>
        </RailLink>
      ))}

      <div className="mt-4 border-t border-ink/10 pt-4">
        <RailLink
          href="/contact?subject=Story+pitch"
          icon={<PenSquare className="h-4 w-4" />}
        >
          Pitch a story
        </RailLink>
      </div>
    </nav>
  );
}

function RailLink({
  href,
  icon,
  children,
  active,
}: {
  href: string;
  icon: React.ReactNode;
  children: React.ReactNode;
  active?: boolean;
}) {
  return (
    <Link
      href={href}
      className={cn(
        "group flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm transition",
        active
          ? "bg-ink text-cream-50"
          : "text-ink-muted hover:bg-ink/5 hover:text-ink",
      )}
    >
      <span
        className={cn(
          "transition-transform duration-300 group-hover:scale-110",
          active ? "text-cream-50" : "text-ink-muted",
        )}
      >
        {icon}
      </span>
      <span className="flex flex-1 items-center gap-2">{children}</span>
    </Link>
  );
}

/* ─────────────────────  CENTER  ───────────────────── */

function FeedToolbar({ count }: { count: number }) {
  return (
    <div className="flex items-center justify-between border-b border-ink/10 pb-4">
      <div className="flex items-baseline gap-3">
        <h2 className="font-display text-xl tracking-tight">Latest</h2>
        <span className="text-xs text-ink-muted">{count} stories</span>
      </div>
      <div className="flex items-center gap-2 text-xs text-ink-muted">
        <Clock className="h-3.5 w-3.5" />
        Sorted by recent
      </div>
    </div>
  );
}

function CategoryPill({
  href,
  active,
  children,
}: {
  href: string;
  active?: boolean;
  children: React.ReactNode;
}) {
  return (
    <Link
      href={href}
      className={cn(
        "inline-flex shrink-0 items-center rounded-full border px-3 py-1.5 text-xs font-medium transition",
        active
          ? "border-ink bg-ink text-cream-50"
          : "border-ink/10 bg-cream-50 text-ink-muted hover:border-ink/30 hover:text-ink",
      )}
    >
      {children}
    </Link>
  );
}

/* ─────────────────────  RIGHT RAIL  ───────────────────── */

function TrendingTags({ tags }: { tags: [string, number][] }) {
  return (
    <div className="rounded-2xl border border-ink/10 bg-cream-50 p-5">
      <p className="inline-flex items-center gap-2 font-mono text-[10px] uppercase tracking-[0.22em] text-ink-muted">
        <Sparkles className="h-3 w-3" />
        Trending tags
      </p>
      <ul className="mt-3 flex flex-wrap gap-1.5">
        {tags.map(([tag, count]) => (
          <li key={tag}>
            <span className="inline-flex items-center gap-1 rounded-full border border-ink/10 bg-cream-100 px-2.5 py-1 text-xs text-ink transition hover:border-ink/30">
              <Hash className="h-3 w-3 text-ink-muted" />
              {tag}
              <span className="text-[10px] text-ink-muted">{count}</span>
            </span>
          </li>
        ))}
      </ul>
    </div>
  );
}

function NewsletterRail() {
  return (
    <div
      id="newsletter"
      className="scroll-mt-28 rounded-2xl border border-ink/10 bg-cream-50 p-5"
    >
      <p className="font-mono text-[10px] uppercase tracking-[0.22em] text-ink-muted">
        Stay in the loop
      </p>
      <p className="mt-2 font-display text-base leading-tight tracking-tight">
        New stories, in your inbox.
      </p>
      <p className="mt-1.5 text-xs text-ink-muted">
        Every couple of weeks. Unsubscribe any time.
      </p>
      <div className="mt-3">
        <NewsletterForm />
      </div>
    </div>
  );
}

/* ─────────────────────  HERO HELPERS  ───────────────────── */

function Stat({
  icon,
  label,
  value,
  topDivider,
}: {
  icon: React.ReactNode;
  label: string;
  value: React.ReactNode;
  topDivider?: boolean;
}) {
  return (
    <div
      className={cn(
        "group/stat relative px-5 py-5 transition-colors duration-200 hover:bg-cream-100/60 md:px-6 md:py-6",
        topDivider ? "border-t border-ink/[0.08]" : "",
      )}
    >
      <dt className="inline-flex items-center gap-1.5 font-mono text-[10px] uppercase tracking-[0.22em] text-ink-muted">
        <span className="text-ink-muted/70 transition-colors duration-200 group-hover/stat:text-terracotta-dark">
          {icon}
        </span>
        {label}
      </dt>
      <dd className="mt-2 font-display text-3xl leading-[0.95] tracking-tight text-ink tabular-nums md:text-[2.25rem]">
        {value}
      </dd>
      {/* Hairline accent that grows from left on hover */}
      <span
        aria-hidden
        className="pointer-events-none absolute bottom-0 left-0 h-px w-0 bg-terracotta-dark/60 transition-[width] duration-500 ease-out group-hover/stat:w-full"
      />
    </div>
  );
}

function formatRelative(date: Date): string {
  const diffMs = Date.now() - date.getTime();
  const day = 1000 * 60 * 60 * 24;
  const days = Math.floor(diffMs / day);
  if (days < 1) return "Today";
  if (days === 1) return "Yesterday";
  if (days < 7) return `${days} days ago`;
  if (days < 30) return `${Math.floor(days / 7)} weeks ago`;
  return new Intl.DateTimeFormat("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
  }).format(date);
}

function AboutRail() {
  return (
    <div className="rounded-2xl border border-ink/10 bg-terracotta/[0.06] p-5">
      <p className="font-mono text-[10px] uppercase tracking-[0.22em] text-terracotta-dark">
        About this journal
      </p>
      <p className="mt-2 text-xs leading-relaxed text-ink-muted">
        Litter news, puppy-care tips and stories from the families our
        puppies go home to.{" "}
        <Link
          href="/about"
          className="text-terracotta-dark underline-offset-4 hover:underline"
        >
          Learn more
        </Link>
        .
      </p>
    </div>
  );
}
