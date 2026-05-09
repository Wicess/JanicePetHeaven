import Link from "next/link";
import Image from "next/image";
import { notFound } from "next/navigation";
import { CheckCircle2, MailCheck } from "lucide-react";
import { db } from "@/lib/db";
import { Button } from "@/components/ui/button";

export const dynamic = "force-dynamic";

interface PageProps {
  params: Promise<{ slug: string }>;
  searchParams: Promise<{ id?: string | string[] }>;
}

export default async function SubmittedPage({
  params,
  searchParams,
}: PageProps) {
  const { slug } = await params;
  const sp = await searchParams;
  const id = Array.isArray(sp.id) ? sp.id[0] : sp.id;

  const pet = await db.pet.findUnique({
    where: { slug },
    include: { media: { where: { isPrimary: true }, take: 1 } },
  });
  if (!pet) notFound();

  return (
    <main className="grain flex-1">
      <div className="container py-16 md:py-24">
        <div className="mx-auto max-w-3xl text-center">
          <span className="inline-flex items-center gap-2 rounded-full border border-sage-dark/30 bg-sage/15 px-4 py-1.5 text-xs uppercase tracking-[0.18em] text-sage-dark">
            <CheckCircle2 className="h-3.5 w-3.5" />
            Application received
          </span>
          <h1 className="mt-7 font-display text-5xl leading-[0.95] tracking-tight md:text-7xl">
            Thank you for applying for{" "}
            <em className="italic text-terracotta">{pet.name}</em>.
          </h1>
          <p className="mt-6 text-lg text-ink-muted">
            We&apos;ll continue the conversation by email — keep an eye on your
            inbox over the next couple of business days.
          </p>
          {id ? (
            <p className="mt-3 text-xs text-ink-muted">
              Reference: <span className="font-mono">{id.slice(0, 12)}</span>
            </p>
          ) : null}
        </div>

        <div className="mx-auto mt-12 grid max-w-3xl gap-8 sm:grid-cols-[180px_1fr] sm:items-center">
          <div className="overflow-hidden rounded-2xl border border-ink/10 bg-cream-50">
            <div className="relative aspect-square bg-cream-200">
              {pet.media[0] ? (
                <Image
                  src={pet.media[0].url}
                  alt={pet.media[0].altText ?? pet.name}
                  fill
                  sizes="180px"
                  className="object-cover"
                />
              ) : null}
            </div>
          </div>
          <div className="rounded-2xl border border-ink/10 bg-cream-50 p-5">
            <p className="inline-flex items-center gap-2 text-xs uppercase tracking-[0.18em] text-ink-muted">
              <MailCheck className="h-3.5 w-3.5" />
              Check your inbox
            </p>
            <p className="mt-3 font-display text-xl tracking-tight">
              {pet.name}&apos;s thinking of you.
            </p>
            <p className="mt-2 text-sm text-ink-muted">
              A real person on our team will read every word you wrote and
              reply directly. No further forms — just an email back.
            </p>
          </div>
        </div>

        <div className="mx-auto mt-12 flex max-w-3xl flex-wrap justify-center gap-3">
          <Link href={`/adopt/${pet.slug}`}>
            <Button variant="outline">Back to {pet.name}&apos;s profile</Button>
          </Link>
          <Link href="/adopt">
            <Button variant="ghost">See other dogs</Button>
          </Link>
        </div>
      </div>
    </main>
  );
}
