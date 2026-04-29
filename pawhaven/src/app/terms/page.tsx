import type { Metadata } from "next";
import { LegalPage } from "@/components/marketing/legal-page";

export const metadata: Metadata = {
  title: "Terms of use",
  description:
    "The rules of the road for using AdoptSphere — applying to adopt, fostering, volunteering, donating, or shopping.",
};

export default function TermsPage() {
  return (
    <LegalPage
      eyebrow="Terms"
      title="The terms,"
      accent="in plain English."
      description="Short, fair, and the same for everyone."
      updated="April 28, 2026"
      sections={[
        {
          title: "Using the site",
          body: (
            <p>
              You may use AdoptSphere for lawful purposes — to learn about
              dogs in our care, apply to adopt, foster, volunteer, donate,
              or shop. Don&apos;t scrape, abuse, or attempt to disrupt the
              service. Don&apos;t submit applications under someone
              else&apos;s name without their permission.
            </p>
          ),
        },
        {
          title: "Adoptions and applications",
          body: (
            <>
              <p>
                Submitting an application doesn&apos;t guarantee adoption.
                We review every application and reserve the right to decline
                for any lawful reason — most often because we believe the
                fit isn&apos;t right.
              </p>
              <p>
                If you adopt, you agree to the terms of the adoption
                agreement signed at finalization, including humane care and
                returning the dog to us if you can no longer keep them.
              </p>
            </>
          ),
        },
        {
          title: "Donations",
          body: (
            <p>
              Donations are non-refundable except in cases of demonstrable
              error. Recurring donations can be canceled at any time by
              emailing us or through your account. Donation receipts are
              issued by email.
            </p>
          ),
        },
        {
          title: "Shop purchases",
          body: (
            <p>
              We accept returns on unused items in original packaging within
              30 days of delivery. We&apos;ll cover return shipping for
              damaged or incorrect items. Refunds are issued to the original
              payment method within 7 business days of receiving the return.
            </p>
          ),
        },
        {
          title: "Limitation of liability",
          body: (
            <p>
              We do our best to provide accurate information about every
              dog, but unknowns sometimes surface. To the fullest extent
              permitted by law, AdoptSphere&apos;s liability for any claim is
              limited to the fees you&apos;ve paid us in the 12 months
              preceding the claim.
            </p>
          ),
        },
        {
          title: "Changes",
          body: (
            <p>
              We may update these terms occasionally. Material changes will
              be announced on this page; the &ldquo;Last updated&rdquo; date
              above will tell you when.
            </p>
          ),
        },
      ]}
    />
  );
}
