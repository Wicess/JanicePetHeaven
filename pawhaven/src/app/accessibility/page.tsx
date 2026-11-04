import type { Metadata } from "next";
import { LegalPage } from "@/components/marketing/legal-page";
import { KENNEL } from "@/lib/kennel";

export const metadata: Metadata = {
  title: `${KENNEL.name} Accessibility Statement`,
  description: `How ${KENNEL.name} keeps its puppy website usable for everyone, whatever device or assistive technology you use, and how to tell us when something doesn't work.`,
  alternates: { canonical: "/accessibility" },
};

export default function AccessibilityPage() {
  return (
    <LegalPage
      eyebrow="Accessibility"
      title="Built to work for"
      accent="everyone."
      description="What we've done, what we're working on, and how to flag a problem."
      updated="April 28, 2026"
      sections={[
        {
          title: "Our commitment",
          body: (
            <p>
              We aim to meet WCAG 2.1 Level AA on every page of this site. We
              audit during design and again before each release, and we treat
              accessibility issues as bugs — not nice-to-haves.
            </p>
          ),
        },
        {
          title: "What we&apos;ve built in",
          body: (
            <ul className="ml-6 flex list-disc flex-col gap-2">
              <li>
                Semantic HTML, descriptive page titles, and proper heading
                order on every page.
              </li>
              <li>
                Keyboard-only navigation across the entire site, including
                forms, dialogs, and the command palette.
              </li>
              <li>
                Visible focus indicators on every interactive element.
              </li>
              <li>
                Color contrast that exceeds WCAG AA minimums for body text.
              </li>
              <li>
                Alt text on all content images; decorative images are marked
                aria-hidden.
              </li>
              <li>
                <code>prefers-reduced-motion</code> respected for animations
                and transitions.
              </li>
            </ul>
          ),
        },
        {
          title: "Known limitations",
          body: (
            <p>
              Some embedded third-party content (payment forms, map embeds)
              may not yet meet our standards. We&apos;re working with our
              vendors to close those gaps.
            </p>
          ),
        },
        {
          title: "Tell us about a problem",
          body: (
            <p>
              If you encounter an accessibility issue, email{" "}
              <a
                href={`mailto:accessibility@${KENNEL.domain}`}
                className="text-terracotta-dark underline-offset-4 hover:underline"
              >
                {`accessibility@${KENNEL.domain}`}
              </a>{" "}
              with the page URL and a description. We aim to respond within
              two business days and to fix critical issues within five.
            </p>
          ),
        },
      ]}
    />
  );
}
