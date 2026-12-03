import Link from "next/link";
import Image from "next/image";
import { ArrowUpRight, MessageCircle, Pin } from "lucide-react";
import { Avatar } from "@/components/ui/avatar";
import { cn } from "@/lib/utils";

export interface StoryFeedCardData {
  slug: string;
  title: string;
  excerpt: string | null;
  coverImage: string | null;
  readingTimeMin: number | null;
  publishedAt: Date | null;
  category: { name: string; slug: string } | null;
  author: { name: string | null; image: string | null; role?: string } | null;
}

function formatRelative(date: Date): string {
  const diffMs = Date.now() - date.getTime();
  const day = 1000 * 60 * 60 * 24;
  const days = Math.floor(diffMs / day);
  if (days < 1) return "Today";
  if (days < 7) return `${days}d ago`;
  if (days < 30) return `${Math.floor(days / 7)}w ago`;
  // Older — fall back to short absolute date
  return new Intl.DateTimeFormat("en-US", {
    month: "short",
    day: "numeric",
    year: days > 365 ? "numeric" : undefined,
  }).format(date);
}

export function StoryFeedCard({
  story,
  pinned,
}: {
  story: StoryFeedCardData;
  pinned?: boolean;
}) {
  const authorName = story.author?.name ?? "Janice Pet Heaven";
  const handle = `@${authorName.toLowerCase().replace(/[^a-z0-9]+/g, "")}`;

  return (
    <article
      className={cn(
        "group relative overflow-hidden rounded-2xl border border-ink/10 bg-cream-50",
        "transition-[border-color,background-color,transform] duration-300",
        "hover:border-ink/25 hover:bg-cream-50/95",
      )}
    >
      <Link
        href={`/blog/${story.slug}`}
        className="absolute inset-0 z-0"
        aria-label={story.title}
      />

      {pinned ? (
        <div className="relative z-10 flex items-center gap-1.5 border-b border-ink/10 bg-cream-100/70 px-5 py-2 font-mono text-[10px] uppercase tracking-[0.18em] text-ink-muted">
          <Pin className="h-3 w-3 -rotate-45" />
          Pinned story
        </div>
      ) : null}

      <div className="relative z-10 p-5 md:p-6">
        {/* Author header */}
        <header className="flex items-start gap-3">
          <Avatar
            size="md"
            name={authorName}
            src={story.author?.image ?? undefined}
          />
          <div className="min-w-0 flex-1">
            <div className="flex flex-wrap items-baseline gap-x-1.5 gap-y-0.5">
              <span className="truncate font-medium text-ink">
                {authorName}
              </span>
              <span className="text-sm text-ink-muted">{handle}</span>
              <span className="text-ink-muted/60">·</span>
              <time
                dateTime={story.publishedAt?.toISOString()}
                className="text-sm text-ink-muted"
                title={
                  story.publishedAt
                    ? new Intl.DateTimeFormat("en-US", {
                        dateStyle: "long",
                      }).format(story.publishedAt)
                    : undefined
                }
              >
                {story.publishedAt ? formatRelative(story.publishedAt) : ""}
              </time>
            </div>
            {story.author?.role ? (
              <p className="text-xs text-ink-muted">{story.author.role}</p>
            ) : null}
          </div>

          {story.category ? (
            <Link
              href={`/blog/category/${story.category.slug}`}
              className="relative z-20 hidden shrink-0 rounded-full border border-ink/10 bg-cream-100 px-2.5 py-0.5 font-mono text-[10px] uppercase tracking-[0.18em] text-ink-muted transition hover:border-ink/30 hover:text-ink sm:inline-block"
            >
              {story.category.name}
            </Link>
          ) : null}
        </header>

        {/* Title + excerpt */}
        <div className="mt-4">
          <h3 className="font-serif text-2xl leading-[1.15] tracking-tight text-ink md:text-[1.7rem]">
            {story.title}
          </h3>
          {story.excerpt ? (
            <p className="mt-2 line-clamp-3 text-[15px] leading-relaxed text-ink-muted">
              {story.excerpt}
            </p>
          ) : null}
        </div>

        {/* Cover media */}
        {story.coverImage ? (
          <div className="mt-4 overflow-hidden rounded-xl border border-ink/5 bg-cream-200">
            <div className="relative aspect-[16/9]">
              <Image
                src={story.coverImage}
                alt=""
                fill
                sizes="(max-width: 768px) 100vw, 640px"
                className="object-cover transition-transform duration-700 ease-out group-hover:scale-[1.02]"
              />
            </div>
          </div>
        ) : null}

        {/* Footer engagement bar — Twitter/Facebook style */}
        <footer className="mt-4 flex items-center justify-between border-t border-ink/[0.06] pt-3">
          <div className="flex items-center gap-4 text-xs text-ink-muted">
            <span className="inline-flex items-center gap-1.5">
              <MessageCircle className="h-3.5 w-3.5" />
              {story.readingTimeMin ?? 4} min read
            </span>
            {story.category ? (
              <span className="hidden items-center gap-1.5 sm:inline-flex">
                <span className="h-1.5 w-1.5 rounded-full bg-terracotta" />
                {story.category.name}
              </span>
            ) : null}
          </div>
          <div className="flex items-center gap-2">
            <span className="inline-flex items-center gap-1 rounded-full px-3 py-1 text-xs font-medium text-ink-muted transition group-hover:bg-ink group-hover:text-cream-50">
              Read
              <ArrowUpRight className="h-3.5 w-3.5 transition-transform duration-300 group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
            </span>
          </div>
        </footer>
      </div>
    </article>
  );
}
