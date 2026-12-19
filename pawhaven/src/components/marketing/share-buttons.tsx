"use client";

import * as React from "react";
import { Check, Copy, Mail, Share2 } from "lucide-react";

const SITE_ORIGIN =
  process.env.NEXT_PUBLIC_SITE_URL ?? "https://janicepetheaven.com";

export function ShareButtons({
  title,
  slug,
}: {
  title: string;
  slug: string;
}) {
  const [copied, setCopied] = React.useState(false);
  // Same absolute address on server and client. Reading window here left the
  // server's bare "/blog/…" in the cached page's email link.
  const url = new URL(slug, SITE_ORIGIN).toString();

  const onShare = async () => {
    if (typeof navigator !== "undefined" && navigator.share) {
      try {
        await navigator.share({ title, url });
        return;
      } catch {
        // user canceled — fall through
      }
    }
    onCopy();
  };

  const onCopy = async () => {
    try {
      await navigator.clipboard.writeText(url);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1500);
    } catch {
      // ignore
    }
  };

  const mailto = `mailto:?subject=${encodeURIComponent(title)}&body=${encodeURIComponent(url)}`;

  return (
    <div className="flex flex-wrap gap-2">
      <button
        type="button"
        onClick={onShare}
        className="inline-flex items-center gap-2 rounded-full border border-ink/15 bg-cream-50 px-3.5 py-1.5 text-xs font-medium text-ink transition hover:border-ink/40"
      >
        <Share2 className="h-3.5 w-3.5" />
        Share
      </button>
      <button
        type="button"
        onClick={onCopy}
        className="inline-flex items-center gap-2 rounded-full border border-ink/15 bg-cream-50 px-3.5 py-1.5 text-xs font-medium text-ink transition hover:border-ink/40"
      >
        {copied ? (
          <>
            <Check className="h-3.5 w-3.5 text-sage-dark" />
            Copied
          </>
        ) : (
          <>
            <Copy className="h-3.5 w-3.5" />
            Copy link
          </>
        )}
      </button>
      <a
        href={mailto}
        className="inline-flex items-center gap-2 rounded-full border border-ink/15 bg-cream-50 px-3.5 py-1.5 text-xs font-medium text-ink transition hover:border-ink/40"
      >
        <Mail className="h-3.5 w-3.5" />
        Email
      </a>
    </div>
  );
}
