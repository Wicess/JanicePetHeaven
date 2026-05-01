import type { Metadata } from "next";
import Link from "next/link";
import Image from "next/image";
import {
  ArrowRight,
  Heart,
  HeartHandshake,
  ShieldCheck,
  Sparkles,
  Stethoscope,
  Sun,
  Truck,
  UserRound,
  Users,
} from "lucide-react";

export const metadata: Metadata = {
  title: "About AdoptSphere",
  description:
    "Why we exist, who we serve, and the standards behind every adoption.",
};

export default function AboutPage() {
  return (
    <main className="grain flex-1 bg-cream-50">
      {/* ─────────────────────────  HERO  ───────────────────────── */}
      <section className="relative isolate overflow-hidden">
        <div className="relative h-[34vh] min-h-[260px] w-full md:h-[44vh]">
          <Image
            src="/images/about-hero.jpg"
            alt=""
            fill
            priority
            quality={90}
            sizes="100vw"
            className="object-cover"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-ink/55 via-ink/15 to-transparent" />
          <div className="container absolute inset-x-0 bottom-0 pb-7 md:pb-10">
            <h1 className="font-serif text-4xl italic leading-[1.05] tracking-tight text-cream-50 sm:text-5xl md:text-6xl lg:text-[5rem]">
              Every Paw Has
              <br />A Place To Belong
            </h1>
            <p className="mt-3 max-w-md font-mono text-[11px] uppercase tracking-[0.22em] text-cream-50/80">
              <span className="mr-2 inline-block h-px w-6 align-middle bg-cream-50/60" />
              Since 2014 · AdoptSphere
            </p>
          </div>
        </div>
      </section>

      {/* ─────────────────────────  ABOUT  ───────────────────────── */}
      <section className="bg-cream-50 py-12 md:py-16">
        <div className="container">
          <div className="grid items-center gap-8 md:grid-cols-2 md:gap-12 lg:gap-16">
            <div>
              <Sun
                aria-hidden
                strokeWidth={1.25}
                className="h-7 w-7 text-ink"
              />
              <h2 className="mt-4 font-serif text-3xl leading-[1.05] tracking-tight md:text-4xl lg:text-[2.75rem]">
                About{" "}
                <em className="font-serif italic font-medium text-ink">
                  AdoptSphere
                </em>
              </h2>
              <p className="mt-5 text-justify font-body text-[17px] leading-[1.7] text-ink-soft md:text-[18px]">
                AdoptSphere exists to restore the quiet, ordinary joy of a dog
                asleep at your feet. Founded by Ana Reyes after a decade
                fostering through county shelters, we are a curated bridge
                between vetted partners and families ready to welcome them
                home — with honest medical histories, real temperament notes,
                and a team that picks up the phone.
              </p>
            </div>

            <div className="relative aspect-[4/3] overflow-hidden rounded-[1.25rem] bg-cream-200 md:aspect-[5/4]">
              <Image
                src="/images/contact-about.jpg"
                alt="A rescued dog resting peacefully in their new home"
                fill
                quality={90}
                sizes="(max-width: 768px) 100vw, 45vw"
                className="object-cover"
              />
            </div>
          </div>
        </div>
      </section>

      {/* ─────────────────────────  MISSION  ───────────────────────── */}
      <section className="bg-teal-soft/40 py-12 md:py-16">
        <div className="container">
          <div className="grid items-center gap-8 md:grid-cols-2 md:gap-12 lg:gap-16">
            <div className="relative order-last aspect-[4/3] overflow-hidden rounded-[1.25rem] bg-cream-200 md:order-first md:aspect-[5/4]">
              <Image
                src="/images/contact-mission.jpg"
                alt="A volunteer caring for a shelter dog"
                fill
                quality={90}
                sizes="(max-width: 768px) 100vw, 45vw"
                className="object-cover"
              />
            </div>

            <div>
              <UserRound
                aria-hidden
                strokeWidth={1.25}
                className="h-7 w-7 text-ink"
              />
              <h2 className="mt-4 font-serif text-3xl leading-[1.05] tracking-tight md:text-4xl lg:text-[2.75rem]">
                Our{" "}
                <em className="font-serif italic font-medium text-ink">
                  Mission
                </em>
              </h2>
              <p className="mt-5 text-justify font-body text-[17px] leading-[1.7] text-ink-soft md:text-[18px]">
                We make adoption feel less like a transaction and more like an
                introduction — between the dog who has waited and the
                household ready to make room. Honest, unhurried, and made to
                last.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* ─────────────────  CARE YOU CAN FEEL  (3-column)  ───────────────── */}
      <section className="bg-cream-200/50 py-12 md:py-16">
        <div className="container">
          <h2 className="text-center font-serif text-3xl leading-tight tracking-tight md:text-5xl">
            <em className="italic font-medium">Care</em> You Can Feel
          </h2>

          <ul className="mt-10 grid gap-8 md:grid-cols-3 md:gap-7 lg:gap-10">
            {[
              {
                src: "/images/contact-care-1.jpg",
                title: "A New Idea Of Adoption",
                body: "AdoptSphere simplifies the path to bringing a dog home. In a process often weighed down by paperwork and uncertainty, we offer clarity — a calendar, a person, and a plan from the first hello to the first night.",
              },
              {
                src: "/images/contact-care-2.jpg",
                title: "Thoughtful Standards",
                body: "Every dog on our site is medically vetted and behaviourally assessed by our partner shelters. With unwavering standards — full vaccines, spay/neuter, honest temperament notes — we never list a dog we wouldn't bring home ourselves.",
              },
              {
                src: "/images/contact-care-3.jpg",
                title: "Join The Movement",
                body: "We invite our community to rediscover what adoption can be — a quieter, more intentional act of family-building. A life lived with a rescue dog is one of presence, gratitude, and the kind of joy that walks itself to the door at 6am.",
              },
            ].map((c) => (
              <li key={c.title} className="flex flex-col">
                <div className="relative aspect-[4/3] overflow-hidden rounded-[1.25rem] bg-cream-200">
                  <Image
                    src={c.src}
                    alt=""
                    fill
                    quality={85}
                    sizes="(max-width: 768px) 100vw, 33vw"
                    className="object-cover"
                  />
                </div>
                <h3 className="mt-4 font-serif text-xl font-semibold leading-tight tracking-tight md:text-[1.4rem]">
                  {c.title}
                </h3>
                <p className="mt-2.5 text-sm leading-relaxed text-ink-muted">
                  {c.body}
                </p>
              </li>
            ))}
          </ul>
        </div>
      </section>

      {/* ─────────────────────  ADOPTION IS A PROMISE  (CTA)  ───────────────────── */}
      <section className="bg-cream-50 py-12 md:py-16">
        <div className="container">
        <div className="relative isolate overflow-hidden rounded-[1.25rem] bg-teal-dark text-cream-50 md:rounded-[1.75rem]">
          <div className="absolute inset-0 -z-10 opacity-35 mix-blend-overlay">
            <Image
              src="/images/contact-knowledge.jpg"
              alt=""
              fill
              quality={85}
              sizes="100vw"
              className="object-cover"
            />
          </div>
          <div className="absolute inset-0 -z-10 bg-gradient-to-r from-teal-dark via-teal-dark/85 to-teal-dark/40" />

          <div className="relative grid gap-6 p-7 sm:p-10 md:grid-cols-[1.4fr_auto] md:items-center md:gap-10 md:p-12">
            <div>
              <h2 className="font-serif text-3xl leading-[1.05] tracking-tight md:text-[2.75rem]">
                <em className="italic font-medium">Adoption</em> Is A Promise
              </h2>
              <p className="mt-3 max-w-xl text-sm leading-relaxed text-cream-50/85 md:text-base">
                We believe in showing the whole dog — the medical history, the
                quirks, the things their foster has learned at 7am. The point
                isn&apos;t to find any home. It&apos;s to find the right one.
              </p>
            </div>

            <Link
              href="/adopt"
              className="group inline-flex items-center justify-center gap-2 self-start rounded-full bg-cream-50 px-6 py-3 text-xs font-bold uppercase tracking-[0.2em] text-teal-dark transition hover:bg-cream-100 md:self-auto"
            >
              Meet the dogs
              <ArrowRight className="h-4 w-4 transition group-hover:translate-x-0.5" />
            </Link>
          </div>
        </div>
        </div>
      </section>

      {/* ─────────────────────  THE ADOPTSPHERE STANDARD  ───────────────────── */}
      <section className="bg-sage-light/35 py-12 md:py-16">
        <div className="container">
          <div className="mx-auto max-w-2xl text-center">
            <span className="font-mono text-[11px] uppercase tracking-[0.22em] text-ink-muted">
              <span className="mr-2 inline-block h-px w-6 align-middle bg-terracotta-dark/60" />
              The AdoptSphere Standard
            </span>
            <h2 className="mt-3 font-serif text-3xl leading-[1.05] tracking-tight md:text-4xl">
              Six commitments behind
              <br />
              <em className="italic font-medium">every adoption.</em>
            </h2>
          </div>

          <ul className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-3 lg:gap-8">
            {[
              {
                icon: Stethoscope,
                title: "Vet-checked, every dog",
                body: "Full medical workup, vaccines, and spay/neuter complete before any dog is listed.",
              },
              {
                icon: HeartHandshake,
                title: "Honest matchmaking",
                body: "Real temperament notes from foster families — not marketing copy.",
              },
              {
                icon: Truck,
                title: "Local pickup & transport",
                body: "Coordinated handoff or vetted ground transport across the southwest.",
              },
              {
                icon: ShieldCheck,
                title: "Transparent fees",
                body: "Adoption fees fund medical care for the next dog. Itemised, every time.",
              },
              {
                icon: Users,
                title: "Lifetime support",
                body: "A trainer on call for the first year — and a return-to-us promise, always.",
              },
              {
                icon: Sparkles,
                title: "Community-funded",
                body: "Every shop purchase and donation goes back into care for the dogs still waiting.",
              },
            ].map(({ icon: Icon, title, body }) => (
              <li
                key={title}
                className="flex flex-col rounded-[1.25rem] border border-ink/10 bg-cream-50 p-5 md:p-6"
              >
                <Icon
                  strokeWidth={1.25}
                  className="h-7 w-7 text-ink"
                  aria-hidden
                />
                <h3 className="mt-4 font-serif text-lg font-semibold tracking-tight md:text-xl">
                  {title}
                </h3>
                <p className="mt-1.5 text-sm leading-relaxed text-ink-muted">
                  {body}
                </p>
              </li>
            ))}
          </ul>
        </div>
      </section>

      {/* ─────────────────────  GET IN TOUCH (footer band)  ───────────────────── */}
      <section className="bg-terracotta/[0.07] py-10 md:py-14">
        <div className="container flex flex-col items-start justify-between gap-5 md:flex-row md:items-end">
          <div>
            <span className="font-mono text-[11px] uppercase tracking-[0.22em] text-ink-muted">
              Talk to a real person
            </span>
            <h2 className="mt-2 font-serif text-3xl leading-[1.05] tracking-tight md:text-4xl">
              Questions?{" "}
              <em className="italic font-medium">Ask away.</em>
            </h2>
            <p className="mt-3 max-w-xl text-sm text-ink-muted md:text-base">
              <a
                href="mailto:hello@adoptsphere.example"
                className="text-ink underline-offset-4 hover:underline"
              >
                hello@adoptsphere.example
              </a>{" "}
              ·{" "}
              <a
                href="tel:+15125550135"
                className="text-ink underline-offset-4 hover:underline"
              >
                (512) 555-0135
              </a>{" "}
              ·{" "}
              <a
                href="https://maps.google.com/?q=4205+South+Lamar+Austin+TX"
                target="_blank"
                rel="noreferrer noopener"
                className="text-ink underline-offset-4 hover:underline"
              >
                4205 South Lamar, Austin TX
              </a>
              . A real person reads every message and replies within two
              business days.
            </p>
          </div>
          <Link
            href="/contact"
            className="group inline-flex items-center gap-2 rounded-full border border-ink/20 px-5 py-2.5 text-xs font-bold uppercase tracking-[0.2em] text-ink transition hover:border-ink hover:bg-ink hover:text-cream-50"
          >
            <Heart className="h-3.5 w-3.5" />
            Send a message
            <ArrowRight className="h-3.5 w-3.5 transition group-hover:translate-x-0.5" />
          </Link>
        </div>
      </section>
    </main>
  );
}
