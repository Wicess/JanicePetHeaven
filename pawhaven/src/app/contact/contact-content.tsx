"use client";

import * as React from "react";
import { motion } from "framer-motion";
import { Clock, Mail, MapPin, Phone, Sparkles } from "lucide-react";
import { ContactForm } from "@/app/contact/contact-form";
import { SocialLinks, type SocialLink } from "@/components/layout/socials";
import { fadeUp, stagger } from "@/lib/motion";

export function ContactContent({
  defaultSubject,
  email,
  phone,
  address,
  socials,
}: {
  defaultSubject?: string;
  /* Passed from the server page: the kennel's details are admin-edited, so
     they must come from KENNEL rather than being written in here. */
  email: string;
  /** Null until saved in /admin/settings, so no placeholder is shown. */
  phone: string | null;
  address: string | null;
  socials: SocialLink[];
}) {
  return (
    <main className="grain relative isolate flex-1 overflow-hidden bg-cream-100">
      {/* Ambient backdrop — soft brand orbs that drift */}
      <AmbientFx />

      <section className="container relative py-6 md:py-8">
        {/* Tight header */}
        <motion.header
          variants={stagger(0.1)}
          initial="hidden"
          animate="show"
          className="flex flex-col gap-3 md:flex-row md:items-end md:justify-between md:gap-6"
        >
          <motion.div variants={fadeUp}>
            <span className="inline-flex items-center gap-2 rounded-full border border-ink/10 bg-cream-50/80 px-3 py-1 text-[11px] uppercase tracking-[0.18em] text-ink-muted backdrop-blur">
              <span className="relative flex h-1.5 w-1.5">
                <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-terracotta opacity-70" />
                <span className="relative inline-flex h-1.5 w-1.5 rounded-full bg-terracotta" />
              </span>
              Contact
            </span>
            <h1 className="mt-3 font-display text-3xl leading-[1.02] tracking-tight md:text-4xl lg:text-5xl">
              Got a question?{" "}
              <em className="italic text-terracotta">Ask away.</em>
            </h1>
          </motion.div>
          <motion.p
            variants={fadeUp}
            className="max-w-sm text-sm text-ink-muted md:text-right"
          >
            We read every message and write back within two business days.
          </motion.p>
        </motion.header>

        {/* Form + aside */}
        <motion.div
          variants={stagger(0.12)}
          initial="hidden"
          animate="show"
          className="mt-6 grid gap-5 lg:grid-cols-[1.45fr_1fr] lg:gap-8 lg:items-start"
        >
          <motion.div
            variants={fadeUp}
            className="rounded-[1.5rem] border border-ink/10 bg-cream-50/95 p-5 shadow-[0_30px_60px_-40px_rgba(17,17,15,0.25)] backdrop-blur transition-shadow duration-300 hover:shadow-[0_40px_80px_-40px_rgba(17,17,15,0.3)] md:p-7"
          >
            <ContactForm defaultSubject={defaultSubject} />
          </motion.div>

          <motion.aside
            variants={stagger(0.08)}
            className="flex flex-col gap-4"
          >
            <motion.div
              variants={fadeUp}
              className="rounded-[1.5rem] border border-ink/10 bg-cream-50/95 p-5 shadow-[0_30px_60px_-40px_rgba(17,17,15,0.2)] backdrop-blur md:p-6"
            >
              <h2 className="font-display text-lg tracking-tight">
                Where to find us
              </h2>
              <ul className="mt-3 grid gap-2.5 text-sm text-ink-muted">
                <ContactRow
                  icon={<Mail className="h-4 w-4" />}
                  href={`mailto:${email}`}
                >
                  {email}
                </ContactRow>
                {phone ? (
                  <ContactRow
                    icon={<Phone className="h-4 w-4" />}
                    href={`tel:${phone.replace(/[^\d+]/g, "")}`}
                  >
                    {phone}
                  </ContactRow>
                ) : null}
                {address ? (
                  <ContactRow
                    icon={<MapPin className="h-4 w-4" />}
                    href={`https://maps.google.com/?q=${encodeURIComponent(address)}`}
                    external
                  >
                    {address}
                  </ContactRow>
                ) : null}
              </ul>

              <div className="mt-5 border-t border-ink/10 pt-4">
                {/* No opening hours are published: visits are by appointment,
                    and fixed hours would be a promise nobody has made. */}
                <h3 className="inline-flex items-center gap-2 font-display text-base tracking-tight">
                  <Clock className="h-3.5 w-3.5 text-ink-muted" />
                  Visits &amp; replies
                </h3>
                <ul className="mt-2 grid gap-1 text-sm text-ink-muted">
                  {(
                    [
                      ["Visits", "By appointment"],
                      ["Email replies", "Within two business days"],
                    ] as const
                  ).map(([day, hours]) => (
                    <li key={day} className="flex justify-between gap-4">
                      <span>{day}</span>
                      <span className="text-ink">{hours}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </motion.div>

            <motion.a
              variants={fadeUp}
              href="/faq"
              whileHover={{ y: -2 }}
              transition={{ duration: 0.25, ease: [0.16, 1, 0.3, 1] }}
              className="group flex items-start gap-3 rounded-[1.5rem] border border-ink/10 bg-terracotta/[0.07] p-5 transition-[border-color,background-color] duration-300 hover:border-terracotta/40 hover:bg-terracotta/[0.12]"
            >
              <span className="grid h-9 w-9 shrink-0 place-items-center rounded-full bg-terracotta/15 text-terracotta-dark transition-transform duration-500 group-hover:rotate-[20deg]">
                <Sparkles className="h-4 w-4" />
              </span>
              <div className="text-sm text-ink-muted">
                <p className="font-display text-base tracking-tight text-ink">
                  Questions about a puppy?
                </p>
                <p className="mt-1">
                  Browsing our{" "}
                  <span className="text-terracotta-dark underline-offset-4 group-hover:underline">
                    FAQ
                  </span>{" "}
                  is the fastest way to get an answer.
                </p>
              </div>
            </motion.a>

            {/* Social row — only when at least one profile is saved */}
            {socials.length > 0 ? (
              <motion.div variants={fadeUp} className="px-1">
                <p className="font-mono text-[10px] uppercase tracking-[0.2em] text-ink-muted">
                  Follow us
                </p>
                <SocialLinks links={socials} size="sm" className="mt-3" />
              </motion.div>
            ) : null}
          </motion.aside>
        </motion.div>
      </section>
    </main>
  );
}

function ContactRow({
  icon,
  href,
  external,
  children,
}: {
  icon: React.ReactNode;
  href: string;
  external?: boolean;
  children: React.ReactNode;
}) {
  return (
    <li>
      <a
        href={href}
        {...(external
          ? { target: "_blank", rel: "noreferrer noopener" }
          : null)}
        className="group/row flex items-start gap-2 text-ink-muted transition-colors hover:text-ink"
      >
        <span className="mt-0.5 text-ink transition-transform duration-300 group-hover/row:-translate-y-0.5 group-hover/row:scale-110">
          {icon}
        </span>
        <span className="underline-offset-4 group-hover/row:underline">
          {children}
        </span>
      </a>
    </li>
  );
}

function AmbientFx() {
  return (
    <>
      {/* Dotted grid texture */}
      <div
        aria-hidden
        className="pointer-events-none absolute inset-0 -z-10 opacity-[0.05] [background-image:radial-gradient(circle,#11110F_1px,transparent_1px)] [background-size:22px_22px]"
      />
      {/* Drifting brand orbs */}
      <motion.div
        aria-hidden
        initial={{ opacity: 0 }}
        animate={{
          opacity: 1,
          x: [0, 24, -8, 0],
          y: [0, -16, 12, 0],
        }}
        transition={{
          opacity: { duration: 1.2 },
          x: { duration: 18, repeat: Infinity, ease: "easeInOut" },
          y: { duration: 18, repeat: Infinity, ease: "easeInOut" },
        }}
        className="pointer-events-none absolute -left-32 top-10 -z-10 h-[420px] w-[420px] rounded-full bg-teal/15 [mask-image:radial-gradient(closest-side,#000,transparent)]"
      />
      <motion.div
        aria-hidden
        initial={{ opacity: 0 }}
        animate={{
          opacity: 1,
          x: [0, -28, 16, 0],
          y: [0, 20, -10, 0],
        }}
        transition={{
          opacity: { duration: 1.2, delay: 0.3 },
          x: { duration: 22, repeat: Infinity, ease: "easeInOut" },
          y: { duration: 22, repeat: Infinity, ease: "easeInOut" },
        }}
        className="pointer-events-none absolute -bottom-24 -right-24 -z-10 h-[460px] w-[460px] rounded-full bg-terracotta/15 [mask-image:radial-gradient(closest-side,#000,transparent)]"
      />
    </>
  );
}
