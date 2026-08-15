import Link from "next/link";
import Image from "next/image";
import type { Metadata } from "next";
import { ArrowRight, Heart, Stethoscope, Users } from "lucide-react";
import { PageHero } from "@/components/marketing/page-hero";
import { Button } from "@/components/ui/button";

export const metadata: Metadata = {
  title: "About",
  description:
    "How we breed, what we test for, and why every claim on this site links to the body that issued it.",
};

const VALUES = [
  {
    icon: Heart,
    title: "Match before paperwork",
    body: "We start every adoption with a real conversation, not a 14-page form. The form comes later, and it's short.",
  },
  {
    icon: Stethoscope,
    title: "Medical first, always",
    body: "Every dog gets a full vet visit, vaccines, sterilization, and a microchip before placement. No surprise bills, no surprise diagnoses.",
  },
  {
    icon: Users,
    title: "Foster-led",
    body: "Most of our dogs live in foster homes — not kennels. The notes you read on a profile come from someone who's slept next to that dog.",
  },
];

export default function AboutPage() {
  return (
    <main className="grain flex-1">
      <PageHero
        eyebrow="Our story"
        title="A kinder way to find"
        accent="your dog."
        description="We run four small breed programs from our home. Every parent is health tested before a mating, every puppy leaves with a written guarantee, and we would rather lose a sale than place a dog in a home that was never told the truth."
      />

      <section className="container py-16 md:py-24">
        <div className="grid gap-12 lg:grid-cols-[1.1fr_1fr] lg:items-center lg:gap-20">
          <div>
            <span className="text-xs uppercase tracking-[0.18em] text-ink-muted">
              How we got here
            </span>
            <h2 className="mt-4 font-display text-4xl leading-tight tracking-tight md:text-5xl">
              Three years of dogs, fosters, and {""}
              <em className="italic text-terracotta">spreadsheets.</em>
            </h2>
            <p className="mt-6 text-lg leading-relaxed text-ink-muted">
              We started small — pulling dogs from overcrowded municipal
              shelters in Central Texas and placing them in foster homes
              while we found their people. We&apos;re still small. But the
              system around it has gotten better, faster, and a lot less
              paper.
            </p>
            <p className="mt-4 text-lg leading-relaxed text-ink-muted">
              Today we serve adopters across the U.S., partner with rescues
              and municipal shelters, and provide medical care for dogs no
              shelter could afford to keep alive.
            </p>
          </div>
          <div className="relative aspect-[4/5] overflow-hidden rounded-[2.5rem] bg-cream-200 shadow-[0_30px_60px_-30px_rgba(17,17,15,0.25)]">
            <Image
              src="https://images.unsplash.com/photo-1450778869180-41d0601e046e?auto=format&fit=crop&w=1600&q=90"
              alt="Foster home with two dogs"
              fill
              sizes="(max-width: 1024px) 100vw, 45vw"
              className="object-cover"
            />
          </div>
        </div>
      </section>

      <section className="border-t border-ink/10 bg-cream-50/60">
        <div className="container py-16 md:py-24">
          <h2 className="font-display text-4xl tracking-tight md:text-5xl">
            What we believe.
          </h2>
          <ul className="mt-12 grid gap-px overflow-hidden rounded-3xl border border-ink/10 bg-ink/10 md:grid-cols-3">
            {VALUES.map((v) => (
              <li
                key={v.title}
                className="flex flex-col gap-4 bg-cream-50 p-7 md:p-8"
              >
                <span className="grid h-10 w-10 place-items-center rounded-full bg-cream-200 text-ink">
                  <v.icon className="h-4 w-4" aria-hidden />
                </span>
                <h3 className="font-display text-2xl tracking-tight">
                  {v.title}
                </h3>
                <p className="text-ink-muted">{v.body}</p>
              </li>
            ))}
          </ul>
        </div>
      </section>

      <section className="border-t border-ink/10">
        <div className="container py-16 md:py-24">
          <div className="flex flex-wrap items-end justify-between gap-6">
            <h2 className="font-display text-4xl tracking-tight md:text-5xl">
              Want to help?
            </h2>
          </div>
          <ul className="mt-10 grid gap-6 md:grid-cols-3">
            {[
              {
                href: "/foster",
                title: "Become a foster",
                body: "Open your home for a few weeks at a time. We cover food and vet care.",
              },
              {
                href: "/volunteer",
                title: "Volunteer",
                body: "Walking, transport, photography, events, admin. Two hours or twenty.",
              },
              {
                href: "/donate",
                title: "Donate",
                body: "Every dollar covers vaccines, surgery, or a few extra days of foster care.",
              },
            ].map((card) => (
              <li key={card.href}>
                <Link
                  href={card.href}
                  className="group flex h-full flex-col rounded-3xl border border-ink/10 bg-cream-50 p-7 transition hover:-translate-y-0.5 hover:border-ink/30"
                >
                  <h3 className="font-display text-2xl tracking-tight">
                    {card.title}
                  </h3>
                  <p className="mt-2 flex-1 text-ink-muted">{card.body}</p>
                  <span className="mt-5 inline-flex items-center gap-1 text-sm font-medium underline-offset-4 group-hover:underline">
                    Learn more <ArrowRight className="h-4 w-4" />
                  </span>
                </Link>
              </li>
            ))}
          </ul>
          <div className="mt-12 text-center">
            <Link href="/contact">
              <Button size="lg">Get in touch</Button>
            </Link>
          </div>
        </div>
      </section>
    </main>
  );
}
