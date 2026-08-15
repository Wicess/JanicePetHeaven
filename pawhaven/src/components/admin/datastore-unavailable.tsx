"use client";

import * as React from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { DatabaseZap, Loader2, RotateCw } from "lucide-react";
import { Button } from "@/components/ui/button";

/**
 * The calm screen for "the database did not answer".
 *
 * Shared by two callers that fail in structurally different places:
 *
 *   - `admin/error.tsx`, for anything thrown while rendering a *page*. It
 *     passes `reset`, React's own boundary recovery.
 *   - `admin/layout.tsx`, for the guard's own session read. A layout's error
 *     escapes its own `error.tsx` — the boundary is rendered inside it — so the
 *     layout has to handle this itself. There is no `reset` to pass, and the
 *     component falls back to `router.refresh()`.
 *
 * The automatic retry fires exactly once. A boundary that retries on a loop
 * turns a persistent fault into a silent hammer on a datastore that is already
 * unhealthy, and the operator never finds out anything is wrong.
 */

const AUTO_RETRY_DELAY_MS = 4000;

export function DatastoreUnavailable({
  reset,
  digest,
}: {
  reset?: () => void;
  digest?: string;
}) {
  const router = useRouter();
  const [retrying, setRetrying] = React.useState(false);
  const [autoRetryUsed, setAutoRetryUsed] = React.useState(false);
  const attempted = React.useRef(false);

  const retry = React.useCallback(() => {
    setRetrying(true);
    if (reset) reset();
    else router.refresh();
  }, [reset, router]);

  React.useEffect(() => {
    if (attempted.current) return;
    attempted.current = true;

    const timer = setTimeout(() => {
      setAutoRetryUsed(true);
      retry();
    }, AUTO_RETRY_DELAY_MS);

    return () => clearTimeout(timer);
  }, [retry]);

  // If a refresh-based retry did not fix it, the component stays mounted and
  // the spinner would otherwise spin forever.
  React.useEffect(() => {
    if (!retrying) return;
    const timer = setTimeout(() => setRetrying(false), 3000);
    return () => clearTimeout(timer);
  }, [retrying]);

  return (
    <div className="container flex min-h-[60vh] items-center py-16">
      <div className="mx-auto w-full max-w-lg text-center">
        <span className="mx-auto grid h-12 w-12 place-items-center rounded-full bg-cream-200 text-ink-muted">
          <DatabaseZap className="h-5 w-5" aria-hidden />
        </span>

        <h1 className="mt-6 font-display text-3xl tracking-tight md:text-4xl">
          This screen didn&rsquo;t load.
        </h1>

        <p className="mt-4 text-sm leading-relaxed text-ink-muted">
          This is usually the database waking from sleep — not lost data.
          Nothing you have saved is affected, and it normally clears in a few
          seconds.
        </p>

        <p className="mt-3 text-sm text-ink-muted" aria-live="polite">
          {retrying
            ? "Retrying…"
            : autoRetryUsed
              ? "That retry didn't work. Try again, and if it keeps failing the database may need attention."
              : "Trying again automatically…"}
        </p>

        <div className="mt-8 flex flex-wrap justify-center gap-3">
          <Button onClick={retry} disabled={retrying}>
            {retrying ? (
              <Loader2 className="h-4 w-4 animate-spin" aria-hidden />
            ) : (
              <RotateCw className="h-4 w-4" aria-hidden />
            )}
            Try again
          </Button>
          <Link href="/admin">
            <Button variant="outline">Back to overview</Button>
          </Link>
          <Link href="/">
            <Button variant="ghost">Back to site</Button>
          </Link>
        </div>

        {digest ? (
          <p className="mt-8 text-xs text-ink-muted/70">
            Reference: <span className="font-mono">{digest}</span>
          </p>
        ) : null}
      </div>
    </div>
  );
}
