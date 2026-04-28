import Link from "next/link";
import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { getSession } from "@/lib/auth";
import { SignInForm } from "@/app/sign-in/sign-in-form";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Sign in",
  robots: { index: false },
};

interface PageProps {
  searchParams: Promise<{ redirectTo?: string | string[] }>;
}

export default async function SignInPage({ searchParams }: PageProps) {
  const session = await getSession();
  if (session) redirect("/account");
  const sp = await searchParams;
  const redirectTo = Array.isArray(sp.redirectTo)
    ? sp.redirectTo[0]
    : sp.redirectTo;

  return (
    <main className="grain flex flex-1 items-center">
      <div className="container py-16 md:py-24">
        <div className="mx-auto grid max-w-5xl gap-14 lg:grid-cols-[1.1fr_1fr] lg:items-center">
          <div>
            <span className="inline-flex items-center gap-2 rounded-full border border-ink/10 bg-cream-50 px-3 py-1 text-xs uppercase tracking-[0.18em] text-ink-muted">
              <span className="h-1.5 w-1.5 rounded-full bg-terracotta" />
              Sign in
            </span>
            <h1 className="mt-6 font-display text-5xl leading-[0.95] tracking-tight md:text-6xl">
              Pick up where you{" "}
              <em className="italic text-terracotta">left off.</em>
            </h1>
            <p className="mt-6 max-w-md text-ink-muted">
              See your applications, saved dogs, and post-adoption check-ins —
              all in one place.
            </p>

            <ul className="mt-10 grid max-w-md gap-3 text-sm text-ink-muted">
              <li className="flex gap-3">
                <span className="grid h-7 w-7 flex-shrink-0 place-items-center rounded-full bg-cream-200 font-mono text-[11px]">
                  01
                </span>
                Save dogs you&apos;re interested in
              </li>
              <li className="flex gap-3">
                <span className="grid h-7 w-7 flex-shrink-0 place-items-center rounded-full bg-cream-200 font-mono text-[11px]">
                  02
                </span>
                Track applications and meet-and-greets
              </li>
              <li className="flex gap-3">
                <span className="grid h-7 w-7 flex-shrink-0 place-items-center rounded-full bg-cream-200 font-mono text-[11px]">
                  03
                </span>
                Submit post-adoption check-ins
              </li>
            </ul>
          </div>

          <div className="rounded-[2rem] border border-ink/10 bg-cream-50 p-8 md:p-10">
            <h2 className="font-display text-2xl tracking-tight">
              Continue with your email
            </h2>
            <p className="mt-2 text-sm text-ink-muted">
              We&apos;ll match you to your account if one exists, or create a
              new one for you.
            </p>

            <div className="mt-8">
              <SignInForm redirectTo={redirectTo} />
            </div>

            <div className="mt-8 rounded-2xl bg-cream-100 px-4 py-3 text-xs text-ink-muted">
              <strong className="font-medium text-ink">Dev mode.</strong>{" "}
              For this build, signing in just verifies the email format — no
              password or magic link yet. Production swaps in Auth.js with
              email magic links and Google OAuth.
            </div>

            <p className="mt-8 text-center text-xs text-ink-muted">
              By continuing you agree to our{" "}
              <Link href="/terms" className="underline-offset-4 hover:underline">
                Terms
              </Link>{" "}
              and{" "}
              <Link href="/privacy" className="underline-offset-4 hover:underline">
                Privacy Policy
              </Link>
              .
            </p>
          </div>
        </div>
      </div>
    </main>
  );
}
