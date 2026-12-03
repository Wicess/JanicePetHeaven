import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { Avatar } from "@/components/ui/avatar";
import { ShareButtons } from "@/components/marketing/share-buttons";

export function AuthorRailCard({
  author,
  publishedAt,
  readingTimeMin,
  shareTitle,
  shareSlug,
  backHref,
  backLabel,
}: {
  author: { name: string | null; image: string | null; role?: string } | null;
  publishedAt: Date | null;
  readingTimeMin: number | null;
  shareTitle: string;
  shareSlug: string;
  backHref: string;
  backLabel: string;
}) {
  const name = author?.name ?? "Janice Pet Heaven";
  const handle = `@${name.toLowerCase().replace(/[^a-z0-9]+/g, "")}`;

  return (
    <div className="flex flex-col gap-6">
      <Link
        href={backHref}
        className="group inline-flex items-center gap-2 text-sm text-ink-muted transition hover:text-ink"
      >
        <ArrowLeft className="h-3.5 w-3.5 transition-transform duration-300 group-hover:-translate-x-0.5" />
        {backLabel}
      </Link>

      <div className="rounded-2xl border border-ink/10 bg-cream-50 p-5">
        <div className="flex items-start gap-3">
          <Avatar size="lg" name={name} src={author?.image ?? undefined} />
          <div className="min-w-0">
            <p className="truncate font-display text-lg leading-tight tracking-tight">
              {name}
            </p>
            <p className="text-sm text-ink-muted">{handle}</p>
            {author?.role ? (
              <p className="mt-0.5 text-xs text-ink-muted">{author.role}</p>
            ) : null}
          </div>
        </div>

        <dl className="mt-4 grid grid-cols-2 gap-3 border-t border-ink/[0.06] pt-4 text-xs">
          <div>
            <dt className="font-mono uppercase tracking-[0.18em] text-ink-muted">
              Published
            </dt>
            <dd className="mt-0.5 font-medium text-ink">
              {publishedAt
                ? new Intl.DateTimeFormat("en-US", {
                    month: "short",
                    day: "numeric",
                    year: "numeric",
                  }).format(publishedAt)
                : "Unpublished"}
            </dd>
          </div>
          <div>
            <dt className="font-mono uppercase tracking-[0.18em] text-ink-muted">
              Read time
            </dt>
            <dd className="mt-0.5 font-medium text-ink">
              {readingTimeMin ?? 4} min
            </dd>
          </div>
        </dl>

        <div className="mt-4 border-t border-ink/[0.06] pt-4">
          <p className="font-mono text-[10px] uppercase tracking-[0.18em] text-ink-muted">
            Share
          </p>
          <div className="mt-2">
            <ShareButtons title={shareTitle} slug={shareSlug} />
          </div>
        </div>
      </div>
    </div>
  );
}
