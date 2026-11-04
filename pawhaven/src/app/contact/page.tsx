import type { Metadata } from "next";
import { ContactContent } from "@/app/contact/contact-content";
import { KENNEL, isKennelPlaceholder } from "@/lib/kennel";
import { SITE, breadcrumbJsonLd } from "@/lib/seo";
import { JsonLd } from "@/components/seo/json-ld";

export const metadata: Metadata = {
  title: `Contact ${KENNEL.name}: Puppy Questions, Visits & Video Calls`,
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

  const p = KENNEL.postal;
  const address = `${p.streetAddress}, ${p.addressLocality}, ${p.addressRegion} ${p.postalCode}`;

  return (
    <>
      <JsonLd
        id="breadcrumbs"
        data={breadcrumbJsonLd([
          { name: "Home", url: SITE.url },
          { name: "Contact", url: `${SITE.url}/contact` },
        ])}
      />
    <ContactContent
      defaultSubject={defaultSubject}
      email={KENNEL.inboxEmail}
      phone={isKennelPlaceholder("phone") ? null : KENNEL.phone}
      address={isKennelPlaceholder("address") ? null : address}
      socials={KENNEL.socials}
    />
    </>
  );
}
