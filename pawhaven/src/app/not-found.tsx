import Link from "next/link";
import { Button } from "@/components/ui/button";
import { NotFoundTracker } from "@/components/analytics/page-view-tracker";

export default function NotFound() {
  return (
    <main className="grain flex flex-1 items-center">
      <NotFoundTracker />
      <div className="container py-24 md:py-32">
        <span className="inline-flex items-center gap-2 rounded-full border border-ink/10 bg-cream-50 px-3 py-1 text-xs uppercase tracking-[0.18em] text-ink-muted">
          <span className="h-1.5 w-1.5 rounded-full bg-terracotta" />
          404
        </span>
        <h1 className="mt-6 max-w-3xl font-display text-5xl leading-[0.95] tracking-tight md:text-7xl">
          That page wandered{" "}
          <em className="italic text-terracotta">off the leash.</em>
        </h1>
        <p className="mt-6 max-w-xl text-lg text-ink-muted">
          The link may have moved, or it may not have been built yet — many
          pages are still under construction. Try one of these instead.
        </p>
        <div className="mt-10 flex flex-wrap gap-3">
          <Link href="/">
            <Button>Back to home</Button>
          </Link>
          <Link href="/adopt">
            <Button variant="outline">Find a dog</Button>
          </Link>
          <Link href="/contact">
            <Button variant="ghost">Contact us</Button>
          </Link>
        </div>
      </div>
    </main>
  );
}
