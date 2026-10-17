import type { Metadata } from "next";
import { Mail, MapPin, Phone } from "lucide-react";
import { PageHero } from "@/components/marketing/page-hero";
import { ContactForm } from "@/app/contact/contact-form";
import { KENNEL } from "@/lib/kennel";

export const metadata: Metadata = {
  title: "Contact a French Bulldog, Cavapoo & Poodle breeder",
  description:
    "Ask about a puppy, book a visit or a live video call with the parents, or get a delivery quote to your state. Real people answer within one working day.",
  alternates: { canonical: "/contact" },
};

interface PageProps {
  searchParams: Promise<{ subject?: string }>;
}

export default async function ContactPage({ searchParams }: PageProps) {
  const sp = await searchParams;
  const defaultSubject = sp.subject?.replace(/\+/g, " ");

  return (
    <main className="grain flex-1">
      <PageHero
        eyebrow="Contact"
        title="Got a question?"
        accent="Ask away."
        description="A real person reads every message and replies within two business days."
      />

      <section className="container py-14 md:py-20">
        <div className="grid gap-12 lg:grid-cols-[1.4fr_1fr] lg:gap-16">
          <div className="rounded-[2rem] border border-ink/10 bg-cream-50 p-7 md:p-10">
            <ContactForm defaultSubject={defaultSubject} />
          </div>

          <aside className="flex flex-col gap-4">
            <div className="rounded-3xl border border-ink/10 bg-cream-50 p-6">
              <h2 className="font-display text-xl tracking-tight">
                Where to find us
              </h2>
              <ul className="mt-4 grid gap-3 text-sm text-ink-muted">
                <li className="flex items-start gap-2">
                  <Mail className="mt-0.5 h-4 w-4" />
                  <a
                    href={`mailto:${KENNEL.inboxEmail}`}
                    className="hover:text-ink"
                  >
                    {KENNEL.inboxEmail}
                  </a>
                </li>
                <li className="flex items-start gap-2">
                  <Phone className="mt-0.5 h-4 w-4" />
                  <a
                    href={`tel:${KENNEL.phone.replace(/[^\d+]/g, "")}`}
                    className="hover:text-ink"
                  >
                    {KENNEL.phone}
                  </a>
                </li>
                <li className="flex items-start gap-2">
                  <MapPin className="mt-0.5 h-4 w-4" />
                  {KENNEL.postal.streetAddress}
                  <br />
                  {KENNEL.postal.addressLocality}, {KENNEL.postal.addressRegion}{" "}
                  {KENNEL.postal.postalCode}
                </li>
              </ul>
            </div>

            <div className="rounded-3xl border border-ink/10 bg-cream-50 p-6">
              <h2 className="font-display text-xl tracking-tight">Hours</h2>
              <ul className="mt-4 grid gap-1.5 text-sm text-ink-muted">
                <li>Mon–Fri · 10am–6pm</li>
                <li>Sat · 10am–4pm</li>
                <li>Sun · By appointment</li>
              </ul>
            </div>

            <div className="rounded-3xl border border-ink/10 bg-cream-50 p-6 text-sm text-ink-muted">
              <p className="font-display text-base tracking-tight text-ink">
                Questions about a puppy?
              </p>
              <p className="mt-2">
                Browsing our{" "}
                <a
                  href="/faq"
                  className="text-terracotta-dark underline-offset-4 hover:underline"
                >
                  FAQ
                </a>{" "}
                is the fastest way to get an answer.
              </p>
            </div>
          </aside>
        </div>
      </section>
    </main>
  );
}
