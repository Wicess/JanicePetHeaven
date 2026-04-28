import Link from "next/link";
import Image from "next/image";
import { ArrowRight } from "lucide-react";

export interface BlogTeaserItem {
  slug: string;
  title: string;
  excerpt: string | null;
  coverImage: string | null;
  readingTimeMin: number | null;
  category: { name: string; slug: string } | null;
}

export function BlogTeaser({ posts }: { posts: BlogTeaserItem[] }) {
  if (!posts.length) return null;
  const [hero, ...rest] = posts;
  return (
    <section className="border-t border-ink/10 bg-cream-50/60">
      <div className="container py-20 md:py-28">
        <div className="flex flex-col gap-6 md:flex-row md:items-end md:justify-between">
          <div>
            <span className="text-xs uppercase tracking-[0.18em] text-ink-muted">
              From the journal
            </span>
            <h2 className="mt-3 max-w-2xl font-display text-4xl leading-[0.95] tracking-tight md:text-6xl">
              Reading for the road home.
            </h2>
          </div>
          <Link
            href="/blog"
            className="inline-flex items-center gap-1 text-sm font-medium text-ink underline-offset-4 hover:underline"
          >
            All posts <ArrowRight className="h-4 w-4" />
          </Link>
        </div>

        <div className="mt-12 grid gap-6 lg:grid-cols-2">
          <Link
            href={`/blog/${hero.slug}`}
            className="group relative flex aspect-[4/5] overflow-hidden rounded-3xl border border-ink/10 bg-cream-200 lg:aspect-auto"
          >
            {hero.coverImage ? (
              <Image
                src={hero.coverImage}
                alt={hero.title}
                fill
                sizes="(max-width: 1024px) 100vw, 50vw"
                className="object-cover transition-transform duration-700 ease-out group-hover:scale-105"
              />
            ) : null}
            <div className="absolute inset-0 bg-gradient-to-t from-ink/85 via-ink/20 to-transparent" />
            <div className="relative mt-auto p-8 text-cream-50">
              {hero.category ? (
                <span className="inline-flex rounded-full bg-cream-50/15 px-3 py-1 text-xs uppercase tracking-[0.18em] backdrop-blur">
                  {hero.category.name}
                </span>
              ) : null}
              <h3 className="mt-5 font-display text-3xl leading-tight tracking-tight md:text-4xl">
                {hero.title}
              </h3>
              {hero.excerpt ? (
                <p className="mt-3 max-w-md text-sm text-cream-100/80">
                  {hero.excerpt}
                </p>
              ) : null}
              <p className="mt-5 text-xs uppercase tracking-[0.18em] text-cream-100/60">
                {hero.readingTimeMin ?? 4} min read
              </p>
            </div>
          </Link>

          <ul className="grid gap-6 sm:grid-cols-1">
            {rest.slice(0, 3).map((post) => (
              <li key={post.slug}>
                <Link
                  href={`/blog/${post.slug}`}
                  className="group flex gap-5 rounded-3xl border border-ink/10 bg-cream-50 p-3 transition hover:-translate-y-0.5 hover:border-ink/25"
                >
                  <div className="relative aspect-square w-32 flex-shrink-0 overflow-hidden rounded-2xl bg-cream-200">
                    {post.coverImage ? (
                      <Image
                        src={post.coverImage}
                        alt={post.title}
                        fill
                        sizes="128px"
                        className="object-cover transition-transform duration-700 ease-out group-hover:scale-105"
                      />
                    ) : null}
                  </div>
                  <div className="flex flex-1 flex-col py-2 pr-2">
                    {post.category ? (
                      <span className="text-xs uppercase tracking-[0.16em] text-ink-muted">
                        {post.category.name}
                      </span>
                    ) : null}
                    <h3 className="mt-1 font-display text-xl leading-tight tracking-tight">
                      {post.title}
                    </h3>
                    {post.excerpt ? (
                      <p className="mt-2 line-clamp-2 text-sm text-ink-muted">
                        {post.excerpt}
                      </p>
                    ) : null}
                    <p className="mt-auto text-xs text-ink-muted">
                      {post.readingTimeMin ?? 4} min read
                    </p>
                  </div>
                </Link>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </section>
  );
}
