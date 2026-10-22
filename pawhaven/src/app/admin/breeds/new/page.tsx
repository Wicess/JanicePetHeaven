import Link from "next/link";
import type { Metadata } from "next";
import { ArrowLeft } from "lucide-react";
import { requireAdmin, can } from "@/lib/admin";
import { BreedForm, EMPTY_BREED } from "@/components/admin/breed-form";

export const metadata: Metadata = { title: "Add breed" };
export const dynamic = "force-dynamic";

export default async function NewBreedPage() {
  const admin = await requireAdmin();
  return (
    <div className="container max-w-4xl py-10 md:py-14">
      <Link href="/admin/breeds" className="inline-flex items-center gap-1.5 text-sm text-ink-muted hover:text-ink">
        <ArrowLeft className="h-4 w-4" /> All breeds
      </Link>
      <h1 className="mt-4 font-display text-4xl tracking-tight md:text-5xl">Add a breed</h1>
      <p className="mt-3 max-w-2xl text-sm text-ink-muted">
        Once saved, the breed gets its own page, a menu entry and a place in the puppy filter. Add puppies with this exact breed
        name and they appear under it.
      </p>
      <div className="mt-8">
        {can(admin.role, "taxonomy:write") ? (
          <BreedForm id={null} values={EMPTY_BREED} />
        ) : (
          <p className="rounded-2xl border border-ink/10 bg-cream-50 p-5 text-sm text-ink-muted">Only an admin can add breeds.</p>
        )}
      </div>
    </div>
  );
}
