import type { Metadata } from "next";
import Link from "next/link";
import Image from "next/image";
import {
  ArrowDown,
  ArrowRight,
  Award,
  CalendarHeart,
  Heart,
  HeartHandshake,
  PawPrint,
  Quote,
  ShieldCheck,
  ShoppingBag,
  Sparkles,
  Users,
} from "lucide-react";
import { DonateForm } from "@/app/donate/donate-form";
import { getSession } from "@/lib/auth";

export const metadata: Metadata = {
  title: "Donate",
  description:
    "Every dollar covers vaccines, surgery, or a few extra days of foster care for the dog who isn't ready yet.",
};

export const dynamic = "force-dynamic";

const STORIES = [
  {
    name: "Lola",
    breed: "Mixed · 4yr",
    src: "/images/donate-dog-1.jpg",
    body: "Surrendered with two broken paws. Donor-funded surgery in May. Adopted by a family in Round Rock six weeks later.",
    cost: "$1,240",
    label: "Surgery + recovery",
  },
  {
    name: "Mochi",
    breed: "Shepherd mix · 8mo",
    src: "/images/donate-dog-2.jpg",
    body: "Pulled from a rural shelter at 24 hours' notice. Vaccinated, neutered, and placed with a foster the same week.",
    cost: "$340",
    label: "Intake + vetting",
  },
  {
    name: "Bear",
    breed: "Senior beagle · 11yr",
    src: "/images/donate-dog-3.jpg",
    body: "Diagnosed with a treatable thyroid condition. Now medicated, in foster, and looking for a quiet retirement home.",
    cost: "$220",
    label: "Diagnostics + meds",
  },
] as const;

const OTHER_WAYS = [
  {
    Icon: HeartHandshake,
    title: "Become a foster",
    body: "Open your home for a few weeks at a time — we cover all expenses.",
    href: "/foster",
  },
  {
    Icon: Users,
    title: "Volunteer",
    body: "Walking, transport, photography, events. Two hours a week makes a difference.",
    href: "/volunteer",
  },
  {
    Icon: ShoppingBag,
    title: "Shop the store",
    body: "Every purchase from our shop funds medical care for the next dog.",
    href: "/shop",
  },
  {
    Icon: Sparkles,
    title: "Spread the word",
    body: "Share an adoptable dog. The right family is often one share away.",
    href: "/adopt",
  },
] as const;

interface PageProps {
  searchParams: Promise<{ amount?: string; type?: string }>;
}

export default async function DonatePage({ searchParams }: PageProps) {
  const sp = await searchParams;
  const session = await getSession();
  const initialAmount = sp.amount ? Number(sp.amount) : 50;
  const initialFrequency = sp.type === "monthly" ? "MONTHLY" : "ONE_TIME";

  return (
    <main className="flex-1">
      {/* ───────── 1. HERO — terracotta, urgent + warm ───────── */}
      <section className="relative isolate overflow-hidden bg-terracotta text-cream-50">
        {/* Layer 1 — photograph at higher visibility */}
        <Image
          src="/images/donate-hero.jpg"
          alt=""
          fill
          priority
          quality={85}
          sizes="100vw"
          className="absolute inset-0 -z-10 object-cover opacity-75"
        />
        {/* Layer 2 — soft scrim that protects text contrast without burying the photo */}
        <div
          aria-hidden
          className="pointer-events-none absolute inset-0 -z-10 bg-gradient-to-r from-terracotta-dark/70 via-terracotta-dark/45 to-terracotta-dark/30"
        />
        {/* Layer 2b — extra darken behind the headline column for legibility */}
        <div
          aria-hidden
          className="pointer-events-none absolute inset-0 -z-10 bg-gradient-to-b from-ink/15 via-transparent to-ink/30"
        />
        {/* Layer 3 — soft dotted texture */}
        <div
          aria-hidden
          className="pointer-events-none absolute inset-0 opacity-[0.06] [background-image:radial-gradient(circle,#FFFFFF_1px,transparent_1px)] [background-size:22px_22px]"
        />
        {/* Layer 4 — corner orbs for depth */}
        <div
          aria-hidden
          className="pointer-events-none absolute -right-32 -top-32 h-[460px] w-[460px] rounded-full bg-terracotta-dark/40 blur-3xl"
        />
        <div
          aria-hidden
          className="pointer-events-none absolute -left-24 -bottom-24 h-[380px] w-[380px] rounded-full bg-terracotta-light/30 blur-3xl"
        />
        {/* Layer 5 — bottom vignette to anchor stat block + bottom edge */}
        <div
          aria-hidden
          className="pointer-events-none absolute inset-x-0 bottom-0 h-40 bg-gradient-to-t from-terracotta-dark/40 to-transparent"
        />

        <div className="container relative py-10 md:py-14 lg:py-16">
          <div className="grid items-end gap-10 lg:grid-cols-[1.5fr_1fr] lg:gap-14">
            <div>
              <span className="inline-flex items-center gap-2 rounded-full border border-cream-50/25 bg-cream-50/10 px-3 py-1 font-mono text-[11px] uppercase tracking-[0.22em] backdrop-blur">
                <span className="relative flex h-1.5 w-1.5">
                  <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-cream-50 opacity-70" />
                  <span className="relative inline-flex h-1.5 w-1.5 rounded-full bg-cream-50" />
                </span>
                Live · 14 dogs in active care
              </span>
              <h1 className="mt-5 font-serif text-[clamp(2.75rem,7vw,6rem)] leading-[0.95] tracking-tight">
                Care doesn&apos;t come cheap.
                <br />
                <em className="italic font-medium">Generosity does.</em>
              </h1>
              <p className="mt-5 max-w-xl text-base leading-relaxed text-cream-50/85 md:text-lg">
                Every dollar goes to vaccines, surgery, or a few more days of
                foster care for the dog who isn&apos;t ready yet — the one
                who&apos;s still learning how to trust people.
              </p>
              <div className="mt-7 flex flex-wrap items-center gap-3">
                <Link
                  href="#give"
                  className="group inline-flex items-center gap-2 rounded-full bg-cream-50 px-6 py-3 text-sm font-bold uppercase tracking-[0.18em] text-terracotta-dark transition hover:bg-cream-100"
                >
                  <Heart className="h-4 w-4" />
                  Give now
                  <ArrowDown className="h-4 w-4 transition-transform duration-300 group-hover:translate-y-0.5" />
                </Link>
                <Link
                  href="#stories"
                  className="inline-flex items-center gap-2 rounded-full border border-cream-50/40 px-5 py-3 text-sm font-bold uppercase tracking-[0.18em] text-cream-50 transition hover:bg-cream-50/10"
                >
                  See your impact
                </Link>
              </div>
            </div>

            {/* Stat block */}
            <dl className="grid grid-cols-3 gap-3 rounded-2xl border border-cream-50/15 bg-cream-50/[0.06] p-5 backdrop-blur md:grid-cols-1 md:gap-5 md:p-6 lg:grid-cols-3 lg:gap-3 xl:p-7">
              <Stat label="Raised this month" value="$18,420" />
              <Stat label="Dogs helped YTD" value="384" />
              <Stat label="Monthly donors" value="142" />
            </dl>
          </div>
        </div>
      </section>

      {/* ───────── 2. REAL DOG STORIES — cream ───────── */}
      <section id="stories" className="bg-cream-50 py-10 md:py-14">
        <div className="container">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div>
              <span className="font-mono text-[10px] uppercase tracking-[0.22em] text-ink-muted">
                <span className="mr-2 inline-block h-px w-6 align-middle bg-terracotta-dark/60" />
                Where your money went last quarter
              </span>
              <h2 className="mt-3 font-serif text-3xl leading-tight tracking-tight md:text-5xl">
                Three dogs your last donation{" "}
                <em className="italic text-terracotta-dark">brought home.</em>
              </h2>
            </div>
          </div>

          <ul className="mt-10 grid gap-6 md:grid-cols-3 md:gap-5 lg:gap-6">
            {STORIES.map((s) => (
              <li
                key={s.name}
                className="group flex flex-col overflow-hidden rounded-2xl border border-ink/10 bg-cream-50 transition hover:-translate-y-1 hover:border-ink/20 hover:shadow-[0_30px_60px_-30px_rgba(17,17,15,0.18)]"
              >
                <div className="relative aspect-[4/3] overflow-hidden bg-cream-200">
                  <Image
                    src={s.src}
                    alt={s.name}
                    fill
                    sizes="(max-width: 768px) 100vw, 33vw"
                    className="object-cover transition-transform duration-700 ease-out group-hover:scale-[1.04]"
                  />
                  <span className="absolute left-4 top-4 inline-flex items-center gap-1.5 rounded-full bg-cream-50/95 px-3 py-1 font-mono text-[10px] uppercase tracking-[0.18em] text-ink shadow-sm backdrop-blur">
                    <PawPrint className="h-3 w-3 text-terracotta-dark" />
                    {s.name}
                  </span>
                </div>
                <div className="flex flex-1 flex-col gap-3 p-6">
                  <p className="text-xs uppercase tracking-[0.18em] text-ink-muted">
                    {s.breed}
                  </p>
                  <p className="text-[15px] leading-relaxed text-ink">
                    {s.body}
                  </p>
                  <div className="mt-auto flex items-center justify-between border-t border-ink/[0.06] pt-4">
                    <div>
                      <p className="font-mono text-[10px] uppercase tracking-[0.2em] text-ink-muted">
                        Donor-funded
                      </p>
                      <p className="font-display text-lg leading-none tracking-tight text-ink">
                        {s.cost}
                      </p>
                    </div>
                    <span className="rounded-full bg-sage/20 px-3 py-1 text-[11px] font-medium text-sage-dark">
                      {s.label}
                    </span>
                  </div>
                </div>
              </li>
            ))}
          </ul>
        </div>
      </section>

      {/* ───────── 3. THE FORM — cream-100 with halo ───────── */}
      <section
        id="give"
        className="relative isolate scroll-mt-24 overflow-hidden bg-cream-100 py-10 md:py-14"
      >
        <div
          aria-hidden
          className="pointer-events-none absolute -left-32 top-1/4 h-[460px] w-[460px] rounded-full bg-terracotta/[0.08] blur-3xl"
        />
        <div className="container relative">
          <div className="mx-auto max-w-2xl text-center">
            <span className="font-mono text-[10px] uppercase tracking-[0.22em] text-terracotta-dark">
              <span className="mr-2 inline-block h-px w-6 align-middle bg-terracotta-dark/60" />
              Make a gift
            </span>
            <h2 className="mt-3 font-serif text-3xl leading-tight tracking-tight md:text-5xl">
              Pick a number. We&apos;ll{" "}
              <em className="italic text-terracotta-dark">do the rest.</em>
            </h2>
            <p className="mt-4 text-base text-ink-muted md:text-[17px]">
              Your gift is processed securely. Your impact is shown live as you
              choose an amount.
            </p>
          </div>

          <div className="mx-auto mt-10 max-w-5xl rounded-[2rem] border border-ink/10 bg-cream-50 p-6 shadow-[0_30px_60px_-40px_rgba(17,17,15,0.25)] md:p-10">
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

      {/* ───────── 5. SOCIAL PROOF — teal-soft ───────── */}
      <section className="bg-teal-soft/40 py-10 md:py-14">
        <div className="container">
          <div className="grid gap-10 lg:grid-cols-[1.3fr_1fr] lg:gap-14 lg:items-center">
            {/* Testimonial */}
            <figure className="relative">
              <Quote
                aria-hidden
                className="absolute -left-2 -top-2 h-12 w-12 text-teal/20"
              />
              <blockquote className="relative pl-10 font-serif text-2xl leading-snug tracking-tight text-ink md:text-3xl lg:text-[2rem]">
                &ldquo;We adopted Birdie three years ago. She came with a clean
                bill of health, all her vaccines, even a folder with her foster
                family&apos;s notes. That doesn&apos;t happen by accident — it
                happens because someone funded it before we ever met her.&rdquo;
              </blockquote>
              <figcaption className="mt-6 inline-flex items-center gap-3">
                <span className="grid h-10 w-10 place-items-center rounded-full bg-teal/15 font-mono text-xs text-teal-dark">
                  HM
                </span>
                <div>
                  <p className="font-medium text-ink">Hugo & Maya M.</p>
                  <p className="text-xs text-ink-muted">
                    Adopted Birdie in 2023 · Brooklyn, NY
                  </p>
                </div>
              </figcaption>
            </figure>

            {/* Recent donors strip */}
            <div className="rounded-2xl border border-ink/10 bg-cream-50 p-6">
              <p className="inline-flex items-center gap-2 font-mono text-[10px] uppercase tracking-[0.22em] text-ink-muted">
                <Sparkles className="h-3 w-3" />
                Recent donors
              </p>
              <ul className="mt-4 grid gap-3 text-sm">
                {[
                  ["Maya R.", "$50", "for Lola's surgery"],
                  ["Anonymous", "$25/mo", "monthly · since June"],
                  ["Hugo M.", "$200", "in honor of Birdie"],
                  ["Priya & Wallace", "$100", "—"],
                  ["Joon K.", "$15/mo", "monthly · new"],
                ].map(([who, amt, note]) => (
                  <li
                    key={`${who}-${amt}-${note}`}
                    className="flex items-center justify-between gap-3 border-b border-ink/[0.06] pb-2.5 last:border-0 last:pb-0"
                  >
                    <div className="min-w-0">
                      <p className="truncate font-medium text-ink">{who}</p>
                      <p className="truncate text-[11px] text-ink-muted">
                        {note}
                      </p>
                    </div>
                    <span className="shrink-0 rounded-full bg-cream-100 px-2.5 py-1 font-mono text-[11px] text-ink">
                      {amt}
                    </span>
                  </li>
                ))}
              </ul>
              <p className="mt-4 text-xs text-ink-muted">
                Recent gifts displayed with permission. Anonymous by default.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* ───────── 6. TRANSPARENCY — ink/dark, authoritative ───────── */}
      <section className="relative isolate overflow-hidden bg-ink py-14 text-cream-50/85 md:py-20">
        <div
          aria-hidden
          className="pointer-events-none absolute -right-24 -top-24 h-72 w-72 rounded-full bg-terracotta/15 blur-3xl"
        />
        <div className="container relative">
          <div className="grid gap-10 lg:grid-cols-[1fr_1.5fr] lg:gap-16">
            <div>
              <span className="font-mono text-[10px] uppercase tracking-[0.22em] text-cream-50/55">
                <span className="mr-2 inline-block h-px w-6 align-middle bg-cream-50/40" />
                Transparency
              </span>
              <h2 className="mt-3 font-serif text-3xl leading-tight tracking-tight text-cream-50 md:text-4xl">
                The receipts. <em className="italic">All of them.</em>
              </h2>
              <p className="mt-4 text-sm leading-relaxed text-cream-50/70 md:text-base">
                We&apos;re a registered 501(c)(3) public charity. Our financials
                are independently audited every year. Every gift is
                tax-deductible to the extent allowed by law.
              </p>
            </div>

            <dl className="grid gap-4 sm:grid-cols-2">
              <TrustTile
                Icon={ShieldCheck}
                label="EIN"
                value="86-3247109"
                hint="IRS verified"
              />
              <TrustTile
                Icon={CalendarHeart}
                label="Founded"
                value="2014"
                hint="Austin, TX · operating in 38 states"
              />
              <TrustTile
                Icon={Award}
                label="Charity rating"
                value="A+"
                hint="GuideStar Platinum · Charity Navigator 4-star"
              />
              <TrustTile
                Icon={Users}
                label="Last audit"
                value="Q4 2025"
                hint="Independent · publicly available"
              />
            </dl>
          </div>
        </div>
      </section>

      {/* ───────── 7. OTHER WAYS — warm closing ───────── */}
      <section className="bg-cream-200/50 py-10 md:py-14">
        <div className="container">
          <div className="mx-auto max-w-2xl text-center">
            <span className="font-mono text-[10px] uppercase tracking-[0.22em] text-ink-muted">
              <span className="mr-2 inline-block h-px w-6 align-middle bg-terracotta-dark/60" />
              Not ready to give?
            </span>
            <h2 className="mt-3 font-serif text-3xl leading-tight tracking-tight md:text-4xl">
              Time, attention, and a share count too.
            </h2>
          </div>

          <ul className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {OTHER_WAYS.map(({ Icon, title, body, href }) => (
              <li key={title}>
                <Link
                  href={href}
                  className="group flex h-full flex-col rounded-2xl border border-ink/10 bg-cream-50 p-6 transition hover:-translate-y-1 hover:border-ink/30 hover:shadow-[0_20px_40px_-20px_rgba(17,17,15,0.15)]"
                >
                  <span className="grid h-10 w-10 place-items-center rounded-full bg-terracotta/10 text-terracotta-dark">
                    <Icon className="h-5 w-5" />
                  </span>
                  <h3 className="mt-4 font-display text-lg tracking-tight">
                    {title}
                  </h3>
                  <p className="mt-2 text-sm text-ink-muted">{body}</p>
                  <span className="mt-auto inline-flex items-center gap-1 pt-4 text-sm font-medium text-ink underline-offset-4 group-hover:underline">
                    Learn more
                    <ArrowRight className="h-3.5 w-3.5 transition-transform duration-300 group-hover:translate-x-0.5" />
                  </span>
                </Link>
              </li>
            ))}
          </ul>
        </div>
      </section>
    </main>
  );
}

function Stat({ label, value }: { label: string; value: string }) {
  return (
    <div>
      <dt className="font-mono text-[10px] uppercase tracking-[0.22em] text-cream-50/60">
        {label}
      </dt>
      <dd className="mt-1 font-display text-2xl leading-none tracking-tight text-cream-50 md:text-3xl">
        {value}
      </dd>
    </div>
  );
}

function TrustTile({
  Icon,
  label,
  value,
  hint,
}: {
  Icon: React.ComponentType<{ className?: string }>;
  label: string;
  value: string;
  hint: string;
}) {
  return (
    <div className="rounded-2xl border border-cream-50/10 bg-cream-50/[0.04] p-5">
      <Icon className="h-5 w-5 text-cream-50/60" aria-hidden />
      <p className="mt-3 font-mono text-[10px] uppercase tracking-[0.22em] text-cream-50/55">
        {label}
      </p>
      <p className="mt-1 font-display text-2xl leading-none tracking-tight text-cream-50">
        {value}
      </p>
      <p className="mt-2 text-xs text-cream-50/55">{hint}</p>
    </div>
  );
}
