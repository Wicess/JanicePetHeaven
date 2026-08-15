import { redirect } from "next/navigation";
import type { Metadata } from "next";
import { ShieldCheck } from "lucide-react";
import { getSession } from "@/lib/auth";
import { isAdminRole } from "@/lib/permissions";
import { KENNEL } from "@/lib/kennel";
import { AdminLoginForm } from "@/app/admin-login/login-form";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Admin sign-in",
  // An operator login has no business in an index.
  robots: { index: false, follow: false },
};

interface PageProps {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}

export default async function AdminLoginPage({ searchParams }: PageProps) {
  const sp = await searchParams;
  const raw = Array.isArray(sp.redirectTo) ? sp.redirectTo[0] : sp.redirectTo;

  // An operator who is already signed in should never see this screen.
  const session = await getSession();
  if (session && isAdminRole(session.role)) {
    redirect(raw?.startsWith("/admin") ? raw : "/admin");
  }

  return (
    <main className="flex min-h-screen items-center justify-center bg-neutral-950 px-5 py-16">
      <div className="w-full max-w-sm">
        <div className="flex items-center gap-2.5 text-white">
          <ShieldCheck className="h-5 w-5" />
          <span className="font-display text-lg tracking-tight">
            {KENNEL.name}
          </span>
        </div>

        <h1 className="mt-8 font-display text-3xl tracking-tight text-white">
          Staff sign-in
        </h1>
        <p className="mt-2 text-sm leading-relaxed text-white/50">
          This is the operator console. If you are looking for your own
          application or order, use the{" "}
          <a
            href="/sign-in"
            className="text-white/80 underline underline-offset-4 hover:text-white"
          >
            customer sign-in
          </a>{" "}
          instead.
        </p>

        <div className="mt-8">
          <AdminLoginForm redirectTo={raw} />
        </div>

        <p className="mt-8 text-xs leading-relaxed text-white/30">
          Attempts are rate limited by address and by account. If you are locked
          out, wait for the window to pass rather than retrying — retries extend
          it.
        </p>
      </div>
    </main>
  );
}
