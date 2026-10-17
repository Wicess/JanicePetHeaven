"use client";

import * as React from "react";
import { Check, Share2 } from "lucide-react";

/**
 * Native share sheet on phones; copies the link everywhere else.
 * Replaces a "Share" label that had no handler at all.
 */
export function ShareButton({ title, path }: { title: string; path: string }) {
  const [copied, setCopied] = React.useState(false);

  async function share() {
    const url = `${window.location.origin}${path}`;
    try {
      if (navigator.share) {
        await navigator.share({ title, url });
        return;
      }
      await navigator.clipboard.writeText(url);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      // Dismissing the share sheet throws AbortError — nothing to do.
    }
  }

  return (
    <button
      type="button"
      onClick={share}
      className="flex min-h-10 items-center gap-1.5 text-ink-soft underline-offset-4 transition hover:text-ink hover:underline"
    >
      {copied ? <Check className="h-4 w-4" /> : <Share2 className="h-4 w-4" />}
      <span aria-live="polite">{copied ? "Link copied" : "Share"}</span>
    </button>
  );
}
