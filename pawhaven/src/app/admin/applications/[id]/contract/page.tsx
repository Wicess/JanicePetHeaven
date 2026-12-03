import Link from "next/link";
import { notFound } from "next/navigation";
import { ChevronLeft } from "lucide-react";
import { db } from "@/lib/db";
import { formatCurrency } from "@/lib/utils";
import { PrintButton } from "@/components/admin/print-button";

export const metadata = { title: "Adoption agreement" };
export const dynamic = "force-dynamic";

interface PageProps {
  params: Promise<{ id: string }>;
}

export default async function ContractPage({ params }: PageProps) {
  const { id } = await params;
  const application = await db.application.findUnique({
    where: { id },
    include: { pet: true, applicant: true, contract: true },
  });
  if (!application || !application.contract) notFound();

  const { applicant, pet, contract } = application;

  const today = new Intl.DateTimeFormat("en-US", {
    month: "long",
    day: "numeric",
    year: "numeric",
  }).format(contract.signedAt);

  return (
    <div className="bg-cream-100 min-h-screen">
      <header className="container py-8 print:hidden">
        <div className="flex items-center justify-between">
          <Link
            href={`/admin/applications/${application.id}`}
            className="inline-flex items-center gap-1 text-sm text-ink-muted transition hover:text-ink"
          >
            <ChevronLeft className="h-4 w-4" />
            Back to application
          </Link>
          <PrintButton />
        </div>
      </header>

      <article className="mx-auto my-8 max-w-3xl rounded-3xl border border-ink/10 bg-cream-50 p-10 shadow-[0_30px_60px_-40px_rgba(17,17,15,0.2)] print:my-0 print:rounded-none print:border-0 print:shadow-none">
        <header className="border-b border-ink/10 pb-8">
          <div className="flex items-center justify-between">
            <p className="font-display text-2xl tracking-tight">
              paw<em className="not-italic text-terracotta">haven</em>
            </p>
            <p className="text-xs text-ink-muted">{today}</p>
          </div>
          <h1 className="mt-8 font-display text-4xl tracking-tight">
            Adoption Agreement
          </h1>
          <p className="mt-2 text-ink-muted">
            Reference{" "}
            <span className="font-mono text-ink">
              {contract.id.slice(0, 12).toUpperCase()}
            </span>
          </p>
        </header>

        <section className="mt-8 grid gap-6 sm:grid-cols-2">
          <Block title="Adopter">
            <p className="font-medium text-ink">
              {applicant.name ?? applicant.email}
            </p>
            <p className="text-sm text-ink-muted">{applicant.email}</p>
            {applicant.phone ? (
              <p className="text-sm text-ink-muted">{applicant.phone}</p>
            ) : null}
            {applicant.addressLine1 ? (
              <p className="mt-2 whitespace-pre-line text-sm text-ink-muted">
                {[
                  applicant.addressLine1,
                  applicant.addressLine2,
                  [applicant.city, applicant.state, applicant.postalCode]
                    .filter(Boolean)
                    .join(", "),
                ]
                  .filter(Boolean)
                  .join("\n")}
              </p>
            ) : null}
          </Block>
          <Block title="Animal">
            <p className="font-medium text-ink">{pet.name}</p>
            <p className="text-sm text-ink-muted">
              {[pet.breedPrimary, pet.breedSecondary]
                .filter(Boolean)
                .join(" · ") || "Mixed breed"}
            </p>
            <p className="text-sm text-ink-muted">
              Sex: {pet.sex.toLowerCase()}
              {pet.ageMonths ? ` · ~${pet.ageMonths} mo` : ""}
            </p>
            {pet.microchipId ? (
              <p className="text-sm text-ink-muted">
                Microchip: {pet.microchipId}
              </p>
            ) : null}
          </Block>
        </section>

        <section className="mt-10 space-y-5 leading-relaxed text-ink">
          <p>
            This adoption agreement is entered into between Janice Pet Heaven and the
            adopter named above. By signing below, the adopter acknowledges
            and agrees to the following terms.
          </p>

          <ol className="grid list-decimal gap-3 pl-6">
            <li>
              The adopter agrees to provide humane care, including adequate
              food, water, shelter, exercise, and routine veterinary care for
              the lifetime of the animal.
            </li>
            <li>
              The adopter agrees that the animal will not be used for
              breeding, fighting, research, or any commercial purpose.
            </li>
            <li>
              If at any point the adopter is unable to keep the animal, they
              agree to return the animal to Janice Pet Heaven rather than rehome,
              relinquish, or surrender to any other party.
            </li>
            <li>
              The adopter understands that Janice Pet Heaven has provided all known
              medical and behavioral information about the animal, and that
              past unknowns may surface.
            </li>
            <li>
              The adopter agrees to a follow-up check-in by Janice Pet Heaven at three
              days, three weeks, and three months after adoption.
            </li>
          </ol>

          <p>
            The adoption fee of{" "}
            <strong className="font-medium">
              {formatCurrency(contract.feeCents)}
            </strong>{" "}
            has been received and is non-refundable. It supports the medical
            and foster care of other animals waiting for homes.
          </p>
        </section>

        <section className="mt-12 grid gap-8 sm:grid-cols-2">
          <SignatureBlock label="Adopter" name={contract.signedName} date={today} />
          <SignatureBlock label="Janice Pet Heaven representative" name="Janice Pet Heaven Team" date={today} />
        </section>

        <p className="mt-12 text-xs text-ink-muted">
          This document is a record of the agreement signed on {today}. Keep
          a copy for your records.
        </p>
      </article>

      <div className="container py-8 print:hidden">
        <p className="text-center text-sm text-ink-muted">
          Use your browser&apos;s print dialog (⌘P / Ctrl+P) to save as PDF.
        </p>
      </div>
    </div>
  );
}

function Block({
  title,
  children,
}: {
  title: string;
  children: React.ReactNode;
}) {
  return (
    <div className="rounded-2xl border border-ink/10 p-5">
      <p className="text-xs uppercase tracking-[0.16em] text-ink-muted">
        {title}
      </p>
      <div className="mt-3">{children}</div>
    </div>
  );
}

function SignatureBlock({
  label,
  name,
  date,
}: {
  label: string;
  name: string;
  date: string;
}) {
  return (
    <div>
      <p className="text-xs uppercase tracking-[0.16em] text-ink-muted">
        {label}
      </p>
      <p className="mt-3 font-display text-2xl italic tracking-tight">
        {name}
      </p>
      <p className="mt-2 border-t border-ink pt-2 text-sm text-ink-muted">
        Signed {date}
      </p>
    </div>
  );
}
