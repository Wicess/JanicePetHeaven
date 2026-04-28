"use client";

import * as React from "react";
import Script from "next/script";

/**
 * Cloudflare Turnstile widget. Renders nothing if NEXT_PUBLIC_TURNSTILE_SITE_KEY
 * is not set, so development works out-of-the-box and production picks it up
 * the moment the env var is wired.
 *
 * The widget injects a hidden input named `cf-turnstile-response` into the
 * surrounding form. Server actions read the token off `formData`.
 *
 * For client-side React forms (no FormData), set `onSuccess` to capture the
 * token directly.
 */
export function Turnstile({
  className,
  onSuccess,
}: {
  className?: string;
  onSuccess?: (token: string) => void;
}) {
  const sitekey = process.env.NEXT_PUBLIC_TURNSTILE_SITE_KEY;
  const callbackName = React.useId().replace(/[^a-z0-9]/gi, "");
  const callbackId = `__turnstile_${callbackName}`;

  React.useEffect(() => {
    if (!onSuccess || !sitekey) return;
    const w = window as unknown as Record<string, unknown>;
    w[callbackId] = (token: string) => onSuccess(token);
    return () => {
      delete w[callbackId];
    };
  }, [onSuccess, sitekey, callbackId]);

  if (!sitekey) return null;

  return (
    <>
      <Script
        src="https://challenges.cloudflare.com/turnstile/v0/api.js"
        strategy="afterInteractive"
        async
        defer
      />
      <div
        className={className}
        data-sitekey={sitekey}
        data-callback={onSuccess ? callbackId : undefined}
        data-theme="light"
        data-appearance="interaction-only"
        // The cf-turnstile class is what the script auto-discovers.
        // eslint-disable-next-line react/no-unknown-property
        suppressHydrationWarning
      >
        {/* Cloudflare replaces this with the widget. */}
        <div className="cf-turnstile" data-sitekey={sitekey} data-callback={onSuccess ? callbackId : undefined} />
      </div>
    </>
  );
}
