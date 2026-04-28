import type { Metadata } from "next";
import Image from "next/image";
import { Coffee, HandHeart, House, Stethoscope } from "lucide-react";
import { PageHero } from "@/components/marketing/page-hero";
import { FosterForm } from "@/app/foster/foster-form";
import { getSession } from "@/lib/auth";

export const metadata: Metadata = {
  title: "Become a foster",
  description:
    "Open your home for a few weeks at a time. We cover supplies, food, and vet care.",
};

export const dynamic = "force-dynamic";

const PERKS = [
  {
    icon: Stethoscope,
    title: "We cover medical",
    body: "Every vet visit, medication, and emergency is on us.",
  },
  {
    icon: House,
    title: "Supplies provided",
    body: "Crate, bedding, food, leash, bowls — we drop them off the day the dog arrives.",
  },
  {
    icon: Coffee,
    title: "Real support",
    body: "A foster coordinator is one text away, and we run a small group chat for fosters.",
  },
];

export default async function FosterPage() {
  const session = await getSession();
  return (
    <main className="grain flex-1">
      <PageHero
        eyebrow="Foster"
        title="Foster a dog,"
        accent="change two lives."
        description="Fostering is the single most useful thing one person can do for a dog. We make it easier than you'd expect."
      />

      <section className="container py-14 md:py-20">
        <div className="grid gap-12 lg:grid-cols-[1fr_1.4fr] lg:gap-16">
          <div className="flex flex-col gap-8">
            <ul className="grid gap-4">
              {PERKS.map((p) => (
                <li
                  key={p.title}
                  className="flex items-start gap-4 rounded-3xl border border-ink/10 bg-cream-50 p-5"
                >
                  <span className="grid h-10 w-10 flex-shrink-0 place-items-center rounded-full bg-cream-200 text-ink">
                    <p.icon className="h-4 w-4" />
                  </span>
                  <div>
                    <p className="font-display text-xl tracking-tight">
                      {p.title}
                    </p>
                    <p className="mt-1 text-sm text-ink-muted">{p.body}</p>
                  </div>
                </li>
              ))}
            </ul>

            <div className="relative aspect-[4/5] overflow-hidden rounded-[2.5rem] border border-ink/10 bg-cream-200">
              <Image
                src="https://images.unsplash.com/photo-1583511655857-d19b40a7a54e?auto=format&fit=crop&w=1400&q=85"
                alt="A foster dog at home"
                fill
                sizes="(max-width: 1024px) 100vw, 40vw"
                className="object-cover"
              />
            </div>
          </div>

          <div className="rounded-[2rem] border border-ink/10 bg-cream-50 p-7 md:p-10">
            <h2 className="font-display text-3xl tracking-tight md:text-4xl">
              Apply to foster
            </h2>
            <p className="mt-2 text-sm text-ink-muted">
              Five fields. We&apos;ll be in touch within two business days for
              a quick intro call.
            </p>
            <div className="mt-8">
              <FosterForm
                defaults={
                  session
                    ? {
                        email: session.email,
                        name: session.name ?? undefined,
                      }
                    : undefined
                }
              />
            </div>
          </div>
        </div>
      </section>
    </main>
  );
}
