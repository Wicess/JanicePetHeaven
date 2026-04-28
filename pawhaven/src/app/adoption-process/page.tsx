import Link from "next/link";
import type { Metadata } from "next";
import {
  ClipboardList,
  Coffee,
  FileSignature,
  Heart,
  House,
  Mail,
  Search,
  ShieldCheck,
} from "lucide-react";
import { PageHero } from "@/components/marketing/page-hero";
import { Button } from "@/components/ui/button";

export const metadata: Metadata = {
  title: "Adoption process",
  description:
    "Eight steps from first click to first day home. Here's exactly what to expect.",
};

const STEPS = [
  {
    n: "01",
    icon: Search,
    title: "Browse available dogs",
    body: "Filter by size, age, energy, and compatibility. Save dogs you're interested in to revisit later.",
  },
  {
    n: "02",
    icon: ClipboardList,
    title: "Submit an application",
    body: "Five short steps. We ask about your home, schedule, and pet history — your answers help us match you well.",
  },
  {
    n: "03",
    icon: Mail,
    title: "We confirm by email",
    body: "Look for a confirmation within minutes, with your reference number.",
  },
  {
    n: "04",
    icon: ShieldCheck,
    title: "Our team reviews",
    body: "Most applications are reviewed within 2 business days. We may reach out to your vet.",
  },
  {
    n: "05",
    icon: Coffee,
    title: "Meet-and-greet",
    body: "If we think you're a match, we'll set up an in-person meeting or a video chat with the foster.",
  },
  {
    n: "06",
    icon: FileSignature,
    title: "Sign and pay",
    body: "If you're both happy, you'll sign the adoption agreement and pay the fee. The fee covers vaccines, sterilization, and microchip.",
  },
  {
    n: "07",
    icon: House,
    title: "Bring them home",
    body: "Take your dog home with a starter kit, medical records, and a transition plan for the first week.",
  },
  {
    n: "08",
    icon: Heart,
    title: "We check in",
    body: "Three days, three weeks, three months. We'll ask how it's going, and we're available between if you need us.",
  },
];

export default function AdoptionProcessPage() {
  return (
    <main className="grain flex-1">
      <PageHero
        eyebrow="Adoption process"
        title="From first click to first day home, in"
        accent="eight steps."
        description="No surprises. No hidden hoops. Here's exactly what happens once you find a dog you'd like to meet."
      />

      <section className="container py-12 md:py-16">
        <ol className="grid gap-px overflow-hidden rounded-3xl border border-ink/10 bg-ink/10 sm:grid-cols-2 lg:grid-cols-4">
          {STEPS.map((s) => (
            <li key={s.n} className="flex flex-col gap-5 bg-cream-50 p-6 md:p-7">
              <div className="flex items-center justify-between">
                <span className="grid h-10 w-10 place-items-center rounded-full bg-cream-200 text-ink">
                  <s.icon className="h-4 w-4" aria-hidden />
                </span>
                <span className="font-mono text-xs uppercase tracking-[0.18em] text-ink-muted">
                  {s.n}
                </span>
              </div>
              <div>
                <p className="font-display text-2xl tracking-tight">
                  {s.title}
                </p>
                <p className="mt-2 text-sm text-ink-muted">{s.body}</p>
              </div>
            </li>
          ))}
        </ol>

        <div className="mt-16 rounded-[2rem] border border-ink/10 bg-cream-50 p-10 text-center md:p-14">
          <h2 className="font-display text-3xl tracking-tight md:text-5xl">
            Ready to start?
          </h2>
          <p className="mx-auto mt-4 max-w-xl text-ink-muted">
            Browse our available dogs and apply for the one who looks like a
            match. We&apos;ll handle the rest.
          </p>
          <div className="mt-8 flex flex-wrap justify-center gap-3">
            <Link href="/adopt">
              <Button size="lg">Find a dog</Button>
            </Link>
            <Link href="/contact">
              <Button size="lg" variant="outline">
                Ask a question
              </Button>
            </Link>
          </div>
        </div>
      </section>
    </main>
  );
}
