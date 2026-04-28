import Link from "next/link";
import Image from "next/image";
import { notFound } from "next/navigation";
import { CheckCircle2, MailCheck, MessagesSquare, Coffee, House } from "lucide-react";
import { db } from "@/lib/db";
import { Button } from "@/components/ui/button";

export const dynamic = "force-dynamic";

interface PageProps {
  params: Promise<{ slug: string }>;
  searchParams: Promise<{ id?: string | string[] }>;
}

const TIMELINE = [
  {
    icon: MailCheck,
    title: "We confirm by email",
    body: "Look out for a confirmation in the next few minutes — including your reference number.",
    when: "Today",
  },
  {
    icon: MessagesSquare,
    title: "Our team reviews",
    body: "Most applications are reviewed within 2 business days. We may reach out to your vet.",
    when: "1–3 days",
  },
  {
    icon: Coffee,
    title: "Meet-and-greet",
    body: "If we think you're a match, we'll schedule an in-person or video meeting with the foster.",
    when: "Within a week",
  },
  {
    icon: House,
    title: "Bring them home",
    body: "Sign the adoption agreement, pay the fee, and head home with a starter kit and check-in plan.",
    when: "Soon",
  },
];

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
            A real person on our team will read every word you wrote. Here&apos;s
            what happens next.
          </p>
          {id ? (
            <p className="mt-3 text-xs text-ink-muted">
              Reference: <span className="font-mono">{id.slice(0, 12)}</span>
            </p>
          ) : null}
        </div>

        <div className="mx-auto mt-16 grid max-w-5xl gap-10 lg:grid-cols-[1fr_2fr]">
          <div className="overflow-hidden rounded-[2rem] border border-ink/10 bg-cream-50">
            <div className="relative aspect-[4/5] bg-cream-200">
              {pet.media[0] ? (
                <Image
                  src={pet.media[0].url}
                  alt={pet.media[0].altText ?? pet.name}
                  fill
                  sizes="(max-width: 1024px) 100vw, 33vw"
                  className="object-cover"
                />
              ) : null}
            </div>
            <div className="p-6">
              <p className="font-display text-2xl tracking-tight">{pet.name}</p>
              <p className="text-sm text-ink-muted">
                {[pet.breedPrimary, pet.breedSecondary]
                  .filter(Boolean)
                  .join(" · ") || "Mixed breed"}
              </p>
            </div>
          </div>

          <ol className="flex flex-col">
            {TIMELINE.map((step, i) => (
              <li key={step.title} className="flex gap-5">
                <div className="flex flex-col items-center">
                  <span className="grid h-11 w-11 place-items-center rounded-full bg-cream-50 ring-1 ring-ink/10">
                    <step.icon className="h-5 w-5 text-ink" />
                  </span>
                  {i < TIMELINE.length - 1 ? (
                    <span className="my-2 w-px flex-1 bg-ink/10" />
                  ) : null}
                </div>
                <div className="flex-1 pb-8">
                  <div className="flex items-baseline justify-between gap-3">
                    <h3 className="font-display text-xl tracking-tight">
                      {step.title}
                    </h3>
                    <span className="text-xs uppercase tracking-[0.16em] text-ink-muted">
                      {step.when}
                    </span>
                  </div>
                  <p className="mt-2 text-sm text-ink-muted">{step.body}</p>
                </div>
              </li>
            ))}
          </ol>
        </div>

        <div className="mx-auto mt-16 flex max-w-3xl flex-wrap justify-center gap-3">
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
