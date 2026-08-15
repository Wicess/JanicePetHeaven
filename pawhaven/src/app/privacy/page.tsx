import type { Metadata } from "next";
import { LegalPage } from "@/components/marketing/legal-page";
import { KENNEL } from "@/lib/kennel";

export const metadata: Metadata = {
  title: "Privacy policy",
  description:
    "How PawHaven collects, uses, and protects information from adopters, fosters, volunteers, and supporters.",
};

export default function PrivacyPage() {
  return (
    <LegalPage
      eyebrow="Privacy"
      title="Your information,"
      accent="handled with care."
      description="In plain language: what we collect, why, and how to ask us to delete it."
      updated="April 28, 2026"
      sections={[
        {
          title: "What we collect",
          body: (
            <>
              <p>
                When you apply to adopt, foster, volunteer, donate, or buy
                from the shop, we collect the information you submit —
                typically your name, email, phone, address, and the answers
                you provide on a form. For applications, we also collect the
                contents of your veterinary references, work schedule, and
                household details.
              </p>
              <p>
                We collect some technical information automatically — IP
                address, browser type, and pages viewed — so we can keep the
                site secure and improve it over time.
              </p>
            </>
          ),
        },
        {
          title: "How we use it",
          body: (
            <>
              <p>
                We use this information only for the purposes you submitted
                it: matching adopters with dogs, scheduling visits, fulfilling
                orders, recording donations, coordinating volunteers and
                fosters.
              </p>
              <p>
                We never sell, rent, or share your data for marketing
                purposes. We share information with partners only when needed
                to provide services — for example, the shipping carrier for
                an order, or a veterinary partner for medical follow-up.
              </p>
            </>
          ),
        },
        {
          title: "How long we keep it",
          body: (
            <p>
              We keep adoption records indefinitely so we can support you and
              the dog throughout their life. Order and donation records are
              kept for at least 7 years for tax and accounting purposes.
              Application drafts that aren&apos;t submitted are removed after
              90 days.
            </p>
          ),
        },
        {
          title: "Your rights",
          body: (
            <p>
              You can ask us to provide a copy of the information we hold on
              you, correct inaccuracies, or delete it (where we&apos;re not
              required to keep it for tax or legal reasons). Email{" "}
              <a
                href={`mailto:privacy@${KENNEL.domain}`}
                className="text-terracotta-dark underline-offset-4 hover:underline"
              >
                {`privacy@${KENNEL.domain}`}
              </a>{" "}
              and we&apos;ll respond within 30 days.
            </p>
          ),
        },
        {
          title: "Cookies",
          body: (
            <p>
              We use a small number of essential cookies — a session cookie
              when you sign in, and a cart cookie if you add a product. We
              don&apos;t use advertising or third-party tracking cookies.
            </p>
          ),
        },
      ]}
    />
  );
}
