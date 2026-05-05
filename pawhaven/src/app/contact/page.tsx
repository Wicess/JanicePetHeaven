import type { Metadata } from "next";
import { ContactContent } from "@/app/contact/contact-content";

export const metadata: Metadata = {
  title: "Contact us",
  description: "Questions, feedback, or want to get involved? Drop us a line.",
};

interface PageProps {
  searchParams: Promise<{ subject?: string }>;
}

export default async function ContactPage({ searchParams }: PageProps) {
  const sp = await searchParams;
  const defaultSubject = sp.subject?.replace(/\+/g, " ");

  return <ContactContent defaultSubject={defaultSubject} />;
}
