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
import { SITE, breadcrumbJsonLd } from "@/lib/seo";
import { JsonLd } from "@/components/seo/json-ld";

export const metadata: Metadata = {
  title: "How Buying a Puppy Works: Deposit & Delivery",
  description:
    "Every step of buying a puppy from us, from enquiry and live video call to deposit, vet checks and delivery to your state by ground or flight nanny.",
  alternates: { canonical: "/adoption-process" },
};

/* How a sale actually runs on this site — information pack, video call,
   refundable deposit, handover — rather than the rescue workflow (foster
   meet-and-greets, sterilisation) this page used to describe. */
const STEPS = [
  {
    n: "01",
    icon: Search,
    title: "Choose a puppy",
    body: "Browse French Bulldog, Cavapoo, Poodle and Dachshund puppies, filter by size, age and sex, and save the ones you like.",
  },
  {
    n: "02",
    icon: Mail,
    title: "Get the information pack",
    body: "Request it from the puppy's page. Both parents' health results, the contract and the full price breakdown arrive by email within minutes.",
  },
  {
    n: "03",
    icon: Coffee,
    title: "Meet on a live video call",
    body: "See the puppy and its mother live, ask anything, or visit our home by appointment.",
  },
  {
    n: "04",
    icon: FileSignature,
    title: "Reserve with a refundable deposit",
    body: "Sign the contract and pay the deposit by bank transfer, Zelle or cheque. Change your mind within two weeks and it comes back in full.",
  },
  {
    n: "05",
    icon: ShieldCheck,
    title: "Final vet check",
    body: "Before going home every puppy has a full vet exam, vaccinations to date, deworming and a registered microchip.",
  },
  {
    n: "06",
    icon: House,
    title: "Delivery or pickup",
    body: "We drive your puppy to your door, a flight nanny flies with them in the cabin to your nearest major airport, or you collect. Never cargo.",
  },
  {
    n: "07",
    icon: ClipboardList,
    title: "Your own vet, within 10 days",
    body: "Have your vet examine the puppy. If they find a congenital problem, you choose a full refund or treatment up to the purchase price.",
  },
  {
    n: "08",
    icon: Heart,
    title: "For life",
    body: "A 2-year genetic guarantee, and if you ever can't keep the dog, at any age, they come back to us at no fee.",
  },
];

export default function AdoptionProcessPage() {
  return (
    <main className="grain flex-1">
      <JsonLd
        id="breadcrumbs"
        data={breadcrumbJsonLd([
          { name: "Home", url: SITE.url },
          { name: "How buying a puppy works", url: `${SITE.url}/adoption-process` },
        ])}
      />
      <PageHero
        eyebrow="How buying a puppy works"
        title="How buying a puppy works, in"
        accent="eight steps."
        description="No surprises and nothing paid before you've seen the puppy live. Exactly what happens from choosing a puppy to delivery at your door."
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
            Browse the puppies available now and request the information pack
            for the one you like. We&apos;ll handle the rest.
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
