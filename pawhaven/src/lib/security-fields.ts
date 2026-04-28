// Client-safe constants used by both the form components and the server
// helpers in `lib/security.ts`. Kept in a separate file so client bundles
// don't accidentally drag in next/headers.

export const HONEYPOT_FIELD = "website";
export const TURNSTILE_FIELD = "cf-turnstile-response";
