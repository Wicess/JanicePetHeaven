import Link from "next/link";
import { CheckCircle2 } from "lucide-react";
import { Button } from "@/components/ui/button";

interface PageProps {
  searchParams: Promise<{ n?: string }>;
}

export const metadata = {
  title: "Order received",
};

export default async function CheckoutThanksPage({ searchParams }: PageProps) {
  const sp = await searchParams;
  const number = sp.n;

  return (
    <main className="grain flex-1">
      <div className="container py-16 md:py-24">
        <div className="mx-auto max-w-2xl text-center">
          <span className="inline-flex items-center gap-2 rounded-full border border-sage-dark/30 bg-sage/15 px-4 py-1.5 text-xs uppercase tracking-[0.18em] text-sage-dark">
            <CheckCircle2 className="h-3.5 w-3.5" />
            Order received
          </span>
          <h1 className="mt-7 font-display text-5xl leading-[0.95] tracking-tight md:text-6xl">
            Thank you for{" "}
            <em className="italic text-terracotta">supporting rescue.</em>
          </h1>
          <p className="mt-6 text-lg text-ink-muted">
            Every purchase funds medical care for the next dog in line. A
            confirmation will arrive in your inbox shortly.
          </p>
          {number ? (
            <p className="mt-3 text-xs text-ink-muted">
              Order reference: <span className="font-mono">{number}</span>
            </p>
          ) : null}

          <div className="mt-10 flex flex-wrap justify-center gap-3">
            <Link href="/shop">
              <Button variant="outline">Back to shop</Button>
            </Link>
            <Link href="/">
              <Button variant="ghost">Home</Button>
            </Link>
          </div>
        </div>
      </div>
    </main>
  );
}
