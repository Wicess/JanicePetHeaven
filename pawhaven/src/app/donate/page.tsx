import type { Metadata } from "next";
import Image from "next/image";
import { HandHeart, Stethoscope, Truck } from "lucide-react";
import { PageHero } from "@/components/marketing/page-hero";
import { DonateForm } from "@/app/donate/donate-form";
import { getSession } from "@/lib/auth";

export const metadata: Metadata = {
  title: "Donate",
  description:
    "Every dollar covers vaccines, surgery, or a few extra days of foster care for the dog who isn't ready yet.",
};

export const dynamic = "force-dynamic";

const IMPACT = [
  {
    icon: Stethoscope,
    amount: "$25",
    title: "Core vaccines",
    body: "A full vaccine series for one dog.",
  },
  {
    icon: HandHeart,
    amount: "$75",
    title: "A week in foster care",
    body: "Food, supplies, and check-ins for one foster dog for a week.",
  },
  {
    icon: Truck,
    amount: "$200",
    title: "Spay/neuter surgery",
    body: "A full surgery, including pre- and post-op care.",
  },
];

interface PageProps {
  searchParams: Promise<{ amount?: string; type?: string }>;
}

export default async function DonatePage({ searchParams }: PageProps) {
  const sp = await searchParams;
  const session = await getSession();
  const initialAmount = sp.amount ? Number(sp.amount) : 50;
  const initialFrequency =
    sp.type === "one-time" ? "ONE_TIME" : "ONE_TIME"; // default

  return (
    <main className="grain flex-1">
      <PageHero
        eyebrow="Donate"
        title="Care doesn&rsquo;t come cheap."
        accent="Generosity does."
        description="Every dollar covers vaccines, surgery, or a few extra days of foster care for the dog who isn't ready yet."
      />

      <section className="container py-14 md:py-20">
        <div className="grid gap-12 lg:grid-cols-[1fr_1.4fr] lg:gap-16">
          <div className="flex flex-col gap-10">
            <ul className="flex flex-col gap-4">
              {IMPACT.map((i) => (
                <li
                  key={i.amount}
                  className="flex items-start gap-4 rounded-3xl border border-ink/10 bg-cream-50 p-5"
                >
                  <span className="grid h-10 w-10 flex-shrink-0 place-items-center rounded-full bg-cream-200 text-ink">
                    <i.icon className="h-4 w-4" />
                  </span>
                  <div>
                    <p className="font-display text-2xl tracking-tight">
                      {i.amount} ·{" "}
                      <span className="text-ink-muted">{i.title}</span>
                    </p>
                    <p className="mt-1 text-sm text-ink-muted">{i.body}</p>
                  </div>
                </li>
              ))}
            </ul>

            <div className="relative overflow-hidden rounded-[2.5rem] border border-ink/10 bg-cream-50">
              <div className="relative aspect-[4/3]">
                <Image
                  src="https://images.unsplash.com/photo-1587300003388-59208cc962cb?auto=format&fit=crop&w=1600&q=90"
                  alt="A senior dog resting"
                  fill
                  sizes="(max-width: 1024px) 100vw, 40vw"
                  className="object-cover"
                />
              </div>
              {/*
                The 501(c)(3) claim that used to sit here was removed. The
                kennel is an LLC that sells puppies, not a tax-exempt charity,
                so stating that contributions are tax-deductible was a false
                statement about tax status — a materially different thing from
                marketing copy.

                If a registered nonprofit arm genuinely exists, put the claim
                back together with its EIN so donors can verify it on the IRS
                Tax Exempt Organization Search. Otherwise this page should
                describe what the money actually funds.
              */}
              <p className="p-6 text-sm text-ink-muted">
                Contributions support the health testing, veterinary care and
                socialisation behind every litter. They are not tax-deductible
                and confer no ownership or priority on a future puppy.
              </p>
            </div>
          </div>

          <div className="rounded-[2rem] border border-ink/10 bg-cream-50 p-7 md:p-10">
            <DonateForm
              defaults={
                session
                  ? { email: session.email, name: session.name ?? undefined }
                  : undefined
              }
              initialAmount={Number.isFinite(initialAmount) ? initialAmount : 50}
              initialFrequency={initialFrequency}
            />
          </div>
        </div>
      </section>
    </main>
  );
}
