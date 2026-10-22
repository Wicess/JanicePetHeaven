import { unreplacedKennelPlaceholders } from "@/lib/kennel";

/**
 * Runs once when the server boots, and during `next build`.
 *
 * Warns about kennel details that are still the scaffolded placeholders. The
 * licence numbers matter most: every puppy page, breed hub, the footer and the
 * emailed PDF publish them as verifiable proof, and publishing a licence you
 * do not hold is a federal problem rather than a cosmetic one.
 *
 * This warns rather than throws. Making it fatal would also block `next build`,
 * since instrumentation runs during static generation — set
 * STRICT_KENNEL_CHECK=1 in your deploy pipeline if you want a launch to fail
 * loudly instead.
 */
export async function register() {
  // Load the admin-edited kennel details before the first request, so even
  // the first page and email use them (Node runtime only: it needs Prisma).
  if (process.env.NEXT_RUNTIME === "nodejs") {
    const { refreshKennelSettings } = await import("@/lib/kennel-settings");
    await refreshKennelSettings(true);
    const { refreshBreedPrograms } = await import("@/lib/breed-programs-store");
    await refreshBreedPrograms(true);
  }

  const unreplaced = unreplacedKennelPlaceholders();
  if (unreplaced.length === 0) return;

  const message =
    `KENNEL still uses placeholder values for: ${unreplaced.join(", ")}. ` +
    "Enter the real registration details in Admin → Settings " +
    "before this site is publicly reachable.";

  if (process.env.STRICT_KENNEL_CHECK === "1") {
    throw new Error(message);
  }

  console.warn(
    `\n  ⚠  [kennel] ${message}\n` +
      "     Set STRICT_KENNEL_CHECK=1 to make this fatal in your pipeline.\n",
  );
}

/**
 * Surfaces the real cause of server-side render errors.
 *
 * Without this, a Prisma error thrown during a render reaches Next's error
 * boundary as a class instance, which React cannot serialise — so the console
 * shows "Only plain objects can be passed to Client Components" and
 * "[Error: [object Object]]" instead of the actual failure. That masking cost
 * us real debugging time; this hook prints the underlying error first.
 */
export async function onRequestError(
  error: unknown,
  request: { path?: string; method?: string },
  context: { routerKind?: string; routePath?: string; renderSource?: string },
) {
  const err = error as {
    name?: string;
    message?: string;
    code?: string;
    clientVersion?: string;
    meta?: unknown;
    stack?: string;
  };

  console.error(
    [
      "",
      "──────── server error ────────",
      `route:    ${request.method ?? "?"} ${request.path ?? context.routePath ?? "?"}`,
      `source:   ${context.renderSource ?? context.routerKind ?? "?"}`,
      `name:     ${err?.name ?? typeof error}`,
      `message:  ${err?.message ?? String(error)}`,
      err?.code ? `code:     ${err.code}` : null,
      err?.clientVersion ? `prisma:   ${err.clientVersion}` : null,
      err?.meta ? `meta:     ${JSON.stringify(err.meta)}` : null,
      "",
      err?.stack ?? "(no stack)",
      "──────────────────────────────",
    ]
      .filter(Boolean)
      .join("\n"),
  );
}
