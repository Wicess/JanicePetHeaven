import Link from "next/link";
import Image from "next/image";

export interface BlogPostCardData {
  slug: string;
  title: string;
  excerpt: string | null;
  coverImage: string | null;
  readingTimeMin: number | null;
  publishedAt: Date | null;
  category: { name: string; slug: string } | null;
}

export function BlogPostCard({ post }: { post: BlogPostCardData }) {
  return (
    <Link
      href={`/blog/${post.slug}`}
      className="group flex flex-col overflow-hidden rounded-3xl border border-ink/10 bg-cream-50 transition-[transform,border-color] duration-500 ease-out hover:-translate-y-1 hover:border-ink/25"
    >
      <div className="relative aspect-[5/3] overflow-hidden bg-cream-200">
        {post.coverImage ? (
          <Image
            src={post.coverImage}
            alt={post.title}
            fill
            sizes="(max-width: 768px) 100vw, (max-width: 1280px) 33vw, 25vw"
            className="object-cover transition-transform duration-700 ease-out group-hover:scale-105"
          />
        ) : null}
      </div>
      <div className="flex flex-1 flex-col gap-3 p-6">
        {post.category ? (
          <span className="text-xs uppercase tracking-[0.16em] text-ink-muted">
            {post.category.name}
          </span>
        ) : null}
        <h3 className="font-display text-2xl leading-tight tracking-tight">
          {post.title}
        </h3>
        {post.excerpt ? (
          <p className="line-clamp-3 text-sm text-ink-muted">{post.excerpt}</p>
        ) : null}
        <p className="mt-auto pt-3 text-xs text-ink-muted">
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
    </Link>
  );
}
