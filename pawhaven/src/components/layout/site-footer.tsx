import Link from "next/link";
import { Mail, MapPin, Phone } from "lucide-react";
import { footerNav } from "@/lib/nav";
import { Logo } from "@/components/layout/logo";
import { NewsletterForm } from "@/components/layout/newsletter-form";
import { KENNEL, homeBase, isKennelPlaceholder } from "@/lib/kennel";
import { SocialLinks } from "@/components/layout/socials";

export function SiteFooter() {
  // Phone, address and social icons appear only once they are saved in
  // /admin/settings — never the scaffolded placeholders.
  const showPhone = !isKennelPlaceholder("phone");
  const showAddress = !isKennelPlaceholder("address");
  const socials = KENNEL.socials;

  return (
    <footer className="relative isolate overflow-hidden bg-ink text-cream-50/80">
      {/* Soft brand glows for depth */}
      <div
        aria-hidden
        className="pointer-events-none absolute -left-24 -top-24 h-72 w-72 rounded-full bg-teal/15 [mask-image:radial-gradient(closest-side,#000,transparent)]"
      />
      <div
        aria-hidden
        className="pointer-events-none absolute -bottom-24 -right-24 h-72 w-72 rounded-full bg-terracotta/12 [mask-image:radial-gradient(closest-side,#000,transparent)]"
      />

      <div className="container relative py-9 md:py-11">
        {/* Top — brand + nav */}
        <div className="grid gap-9 lg:grid-cols-[1fr_2fr] lg:gap-14">
          {/* Brand block */}
          <div>
            <Logo tone="light" size="lg" />
            <p className="mt-4 max-w-sm text-sm leading-relaxed text-cream-50/65">
              {isKennelPlaceholder("usdaLicence") ? "A small home breeder" : "A licensed breeder"} of French Bulldog, Cavapoo, Poodle and Dachshund
              puppies, raised at home{homeBase() ? ` in ${homeBase()}` : ""} and
              delivered to all 50 states.
              Every parent health tested, every claim verifiable.
            </p>

            <ul className="mt-5 grid gap-2 text-[13px] text-cream-50/75">
              <li>
                <a
                  href={`mailto:${KENNEL.inboxEmail}`}
                  className="inline-flex items-center gap-2 transition hover:text-cream-50"
                >
                  <Mail className="h-3.5 w-3.5 text-cream-50/55" />
                  {KENNEL.inboxEmail}
                </a>
              </li>
              {showPhone ? (
              <li>
                <a
                  href={`tel:${KENNEL.phone.replace(/[^\d+]/g, "")}`}
                  className="inline-flex items-center gap-2 transition hover:text-cream-50"
                >
                  <Phone className="h-3.5 w-3.5 text-cream-50/55" />
                  {KENNEL.phone}
                </a>
              </li>
              ) : null}
              {showAddress ? (
              <li className="inline-flex items-center gap-2">
                <MapPin className="h-3.5 w-3.5 text-cream-50/55" />
                {KENNEL.address}
              </li>
              ) : null}
            </ul>

            {/* Follow us — only when at least one profile is saved */}
            {socials.length > 0 ? (
            <div className="mt-6">
              <p className="font-mono text-[10px] uppercase tracking-[0.2em] text-cream-50/55">
                Follow us
              </p>
              <SocialLinks links={socials} variant="dark" className="mt-3" />
            </div>
            ) : null}
          </div>

          {/* Nav columns */}
          <div className="grid grid-cols-2 gap-6 sm:grid-cols-4 sm:gap-8">
            {footerNav.map((col) => (
              <div key={col.title}>
                <p className="font-mono text-[11px] uppercase tracking-[0.2em] text-cream-50/55">
                  {col.title}
                </p>
                {/* 40px rows on touch screens (links were ~16px tall and
                    packed together); compact again from md. */}
                <ul className="mt-2 flex flex-col text-sm md:mt-3 md:gap-2 md:text-[13px]">
                  {col.items.map((item) => (
                    <li key={item.href}>
                      <Link
                        href={item.href}
                        className="inline-flex min-h-10 items-center text-cream-50/75 transition hover:text-cream-50 md:min-h-0"
                      >
                        {item.label}
                      </Link>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </div>

        {/* Inline newsletter — light card on dark surface */}
        <div className="mt-9 rounded-2xl border border-cream-50/10 bg-cream-50 p-4 md:flex md:items-center md:gap-6 md:p-5">
          <div className="md:flex-1">
            <p className="font-mono text-[10px] uppercase tracking-[0.2em] text-ink-muted">
              Stay in the loop
            </p>
            <p className="mt-1 text-sm text-ink-muted">
              New litters, health-testing results, and honest breed guides.
            </p>
          </div>
          <div className="mt-3 md:mt-0 md:w-80">
            <NewsletterForm />
          </div>
        </div>

        {/* Bottom bar */}
        <div className="mt-7 flex flex-col items-start justify-between gap-3 border-t border-cream-50/10 pt-5 text-[11px] text-cream-50/55 sm:flex-row sm:items-center">
          <p>
            © {new Date().getFullYear()} {KENNEL.legalName} and the people
            who love them.
          </p>
          <div className="flex items-center gap-3">
            <Link href="/privacy" className="transition hover:text-cream-50">
              Privacy
            </Link>
            <span aria-hidden className="text-cream-50/25">·</span>
            <Link href="/terms" className="transition hover:text-cream-50">
              Terms
            </Link>
            <span aria-hidden className="text-cream-50/25">·</span>
            <Link
              href="/accessibility"
              className="transition hover:text-cream-50"
            >
              Accessibility
            </Link>
            <span aria-hidden className="text-cream-50/25">·</span>
            <Link href="/site-map" className="transition hover:text-cream-50">
              Site map
            </Link>
          </div>
        </div>

        {/* Developer credit. Bottom margin on desktop keeps it clear of the
            fixed "Chat with us" button when the page is scrolled to the end. */}
        <div className="mt-4 flex justify-start sm:mb-16 sm:justify-end">
          <a
            href="mailto:kenj52974@gmail.com"
            aria-label="Contact the developer, W!CE"
            className="group inline-flex items-baseline gap-2.5"
          >
            <span className="font-sans text-[10px] font-medium uppercase tracking-[0.4em] text-cream-50/30 transition-colors duration-300 group-hover:text-cream-50/60">
              Developed by
            </span>
            <span className="animate-sheen bg-gradient-to-r from-cream-50/55 via-cream-50 to-cream-50/55 bg-clip-text font-display text-base font-bold leading-none tracking-wide text-transparent [background-size:200%_auto] motion-reduce:animate-none">
              W!CE
            </span>
          </a>
        </div>
      </div>
    </footer>
  );
}
