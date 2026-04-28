import Link from "next/link";
import { Instagram, Facebook, Mail, Phone, MapPin } from "lucide-react";
import { footerNav } from "@/lib/nav";
import { Logo } from "@/components/layout/logo";
import { NewsletterForm } from "@/components/layout/newsletter-form";

export function SiteFooter() {
  return (
    <footer className="mt-24 border-t border-ink/10 bg-ink text-cream-100">
      <div className="container py-16 md:py-20">
        <div className="grid gap-14 lg:grid-cols-[1.2fr_2fr]">
          <div>
            <Logo className="text-cream-50 [&_span:first-child]:bg-cream-50 [&_span:first-child]:text-ink" />
            <p className="mt-6 max-w-sm text-sm text-cream-100/70">
              A modern adoption platform built so families and dogs can find
              each other without the bureaucratic swamp. Based in Austin,
              serving the U.S.
            </p>
            <div className="mt-8 grid gap-3 text-sm text-cream-100/80">
              <a
                href="mailto:hello@pawhaven.example"
                className="inline-flex items-center gap-2 hover:text-cream-50"
              >
                <Mail className="h-4 w-4" /> hello@pawhaven.example
              </a>
              <a
                href="tel:+15125550135"
                className="inline-flex items-center gap-2 hover:text-cream-50"
              >
                <Phone className="h-4 w-4" /> (512) 555-0135
              </a>
              <span className="inline-flex items-center gap-2">
                <MapPin className="h-4 w-4" /> 4205 South Lamar, Austin, TX
                78704
              </span>
            </div>

            <div className="mt-8 max-w-md">
              <p className="text-xs uppercase tracking-[0.16em] text-cream-100/60">
                Stay in the loop
              </p>
              <p className="mt-2 text-sm text-cream-100/80">
                Adoption stories, new arrivals, and the occasional rescue
                update.
              </p>
              <div className="mt-4">
                <NewsletterForm />
              </div>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-8 sm:grid-cols-4">
            {footerNav.map((col) => (
              <div key={col.title}>
                <p className="text-xs uppercase tracking-[0.16em] text-cream-100/60">
                  {col.title}
                </p>
                <ul className="mt-4 flex flex-col gap-2.5 text-sm">
                  {col.items.map((item) => (
                    <li key={item.href}>
                      <Link
                        href={item.href}
                        className="text-cream-100/80 transition hover:text-cream-50"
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

        <div className="mt-16 flex flex-col items-start justify-between gap-6 border-t border-cream-100/10 pt-8 sm:flex-row sm:items-center">
          <p className="text-xs text-cream-100/60">
            © {new Date().getFullYear()} Pawhaven. Made with care for dogs and
            the people who love them.
          </p>
          <div className="flex items-center gap-2">
            <a
              href="https://instagram.com"
              target="_blank"
              rel="noopener noreferrer"
              aria-label="Instagram"
              className="inline-flex h-9 w-9 items-center justify-center rounded-full border border-cream-100/15 text-cream-100/80 transition hover:border-cream-50/40 hover:text-cream-50"
            >
              <Instagram className="h-4 w-4" />
            </a>
            <a
              href="https://facebook.com"
              target="_blank"
              rel="noopener noreferrer"
              aria-label="Facebook"
              className="inline-flex h-9 w-9 items-center justify-center rounded-full border border-cream-100/15 text-cream-100/80 transition hover:border-cream-50/40 hover:text-cream-50"
            >
              <Facebook className="h-4 w-4" />
            </a>
          </div>
        </div>
      </div>
    </footer>
  );
}
