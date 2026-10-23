import Link from "next/link";
import Image from "next/image";
import { notFound } from "next/navigation";
import { ChevronLeft, ExternalLink, Mail, Phone, MapPin } from "lucide-react";
import { db } from "@/lib/db";
import { ApplicationControls } from "@/components/admin/application-controls";
import { Badge } from "@/components/ui/badge";

export const metadata = { title: "Application" };
export const dynamic = "force-dynamic";

const HOUSING_LABEL: Record<string, string> = {
  HOUSE: "House",
  APARTMENT: "Apartment",
  CONDO: "Condo",
  TOWNHOUSE: "Townhouse",
  MOBILE: "Mobile / RV",
  FARM: "Farm",
  OTHER: "Other",
};

interface PageProps {
  params: Promise<{ id: string }>;
}

export default async function AdminApplicationDetailPage({
  params,
}: PageProps) {
  const { id } = await params;
  const application = await db.application.findUnique({
    where: { id },
    include: {
      pet: { include: { media: { where: { isPrimary: true }, take: 1 } } },
      applicant: true,
      reviewer: true,
      meetGreets: { orderBy: { scheduledAt: "asc" } },
      contract: true,
    },
  });
  if (!application) notFound();

  const { applicant, pet } = application;
  const fullAddress = [
    applicant.addressLine1,
    applicant.addressLine2,
    [applicant.city, applicant.state, applicant.postalCode]
      .filter(Boolean)
      .join(", "),
  ]
    .filter(Boolean)
    .join("\n");

  return (
    <div className="container py-10 md:py-14">
      <Link
        href="/admin/applications"
        className="inline-flex items-center gap-1 text-sm text-ink-muted transition hover:text-ink"
      >
        <ChevronLeft className="h-4 w-4" />
        Back to applications
      </Link>

      <header className="mt-6 flex flex-wrap items-end justify-between gap-6">
        <div>
          <span className="text-xs uppercase tracking-[0.18em] text-ink-muted">
            Application
          </span>
          <h1 className="mt-2 font-display text-4xl tracking-tight md:text-5xl">
            {applicant.name ?? applicant.email}
            <span className="ml-3 text-ink-muted">·</span>{" "}
            <span className="text-ink-muted">for {pet.name}</span>
          </h1>
          <p className="mt-2 text-sm text-ink-muted">
            Submitted{" "}
            {application.submittedAt
              ? new Intl.DateTimeFormat("en-US", {
                  weekday: "short",
                  month: "long",
                  day: "numeric",
                  year: "numeric",
                }).format(application.submittedAt)
              : "—"}
            {application.reviewer
              ? ` · last reviewed by ${application.reviewer.name ?? application.reviewer.email}`
              : ""}
          </p>
        </div>
        {application.contract ? (
          <Link
            href={`/admin/applications/${application.id}/contract`}
            className="inline-flex items-center gap-2 rounded-full bg-ink px-4 py-2 text-sm font-medium text-cream-50 transition hover:bg-ink-soft"
          >
            View contract
            <ExternalLink className="h-3.5 w-3.5" />
          </Link>
        ) : null}
      </header>

      <div className="mt-8 grid grid-cols-1 gap-8 md:mt-10 md:gap-10 lg:grid-cols-[minmax(0,1.4fr)_minmax(0,1fr)] [&>*]:min-w-0">
        {/* Left: applicant + answers */}
        <div className="flex flex-col gap-8">
          {/* Pet card */}
          <Link
            href={`/admin/pets/${pet.id}/edit`}
            className="group flex items-center gap-4 rounded-3xl border border-ink/10 bg-cream-50 p-4 transition hover:border-ink/30"
          >
            <div className="relative h-20 w-20 flex-shrink-0 overflow-hidden rounded-2xl bg-cream-200">
              {pet.media[0] ? (
                <Image
                  src={pet.media[0].url}
                  alt={pet.media[0].altText ?? pet.name}
                  fill
                  sizes="80px"
                  className="object-cover"
                />
              ) : null}
            </div>
            <div className="flex-1">
              <p className="text-xs uppercase tracking-[0.16em] text-ink-muted">
                Applying for
              </p>
              <p className="font-display text-2xl tracking-tight">
                {pet.name}
              </p>
              <p className="text-sm text-ink-muted">
                {[pet.breedPrimary, pet.breedSecondary]
                  .filter(Boolean)
                  .join(" · ") || "Mixed breed"}
              </p>
            </div>
            <Badge variant="outline">{pet.status.toLowerCase()}</Badge>
          </Link>

          {/* Applicant contact */}
          <Section title="Contact">
            <Row label="Email">
              <a
                href={`mailto:${applicant.email}`}
                className="inline-flex items-center gap-2 text-ink underline-offset-4 hover:underline"
              >
                <Mail className="h-4 w-4 text-ink-muted" aria-hidden />
                {applicant.email}
              </a>
            </Row>
            {applicant.phone ? (
              <Row label="Phone">
                <a
                  href={`tel:${applicant.phone}`}
                  className="inline-flex items-center gap-2 text-ink underline-offset-4 hover:underline"
                >
                  <Phone className="h-4 w-4 text-ink-muted" aria-hidden />
                  {applicant.phone}
                </a>
              </Row>
            ) : null}
            {fullAddress ? (
              <Row label="Address">
                <span className="inline-flex items-start gap-2 whitespace-pre-line text-ink">
                  <MapPin className="mt-0.5 h-4 w-4 text-ink-muted" aria-hidden />
                  {fullAddress}
                </span>
              </Row>
            ) : null}
          </Section>

          {/* Home */}
          <Section title="Home">
            <Row label="Housing type">
              {application.housingType
                ? HOUSING_LABEL[application.housingType]
                : "—"}
            </Row>
            <Row label="Owns home">{yesNo(application.ownsHome)}</Row>
            {!application.ownsHome ? (
              <>
                <Row label="Landlord">
                  {application.landlordName ?? "—"}{" "}
                  {application.landlordPhone
                    ? `· ${application.landlordPhone}`
                    : ""}
                </Row>
              </>
            ) : null}
            <Row label="Has yard">{yesNo(application.hasYard)}</Row>
            <Row label="Yard fenced">
              {yesNo(application.hasFence)}
              {application.fenceHeightFt
                ? ` · ${application.fenceHeightFt} ft`
                : ""}
            </Row>
          </Section>

          <Section title="Household">
            <Row label="Size">{application.householdSize ?? "—"}</Row>
            <Row label="Children">
              {yesNo(application.hasChildren)}
              {application.childrenAges
                ? ` · ${application.childrenAges}`
                : ""}
            </Row>
            <Row label="Hours alone">
              {application.hoursAlone ?? "—"}
            </Row>
            <Row label="Schedule">
              <span className="whitespace-pre-line">
                {application.workSchedule ?? "—"}
              </span>
            </Row>
          </Section>

          <Section title="Pet history">
            <Row label="Current pets">
              <span className="whitespace-pre-line">
                {application.currentPets || "—"}
              </span>
            </Row>
            <Row label="Past pets">
              <span className="whitespace-pre-line">
                {application.pastPets || "—"}
              </span>
            </Row>
            <Row label="Vet">
              {application.vetName ?? "—"}{" "}
              {application.vetPhone ? `· ${application.vetPhone}` : ""}
            </Row>
          </Section>

          <Section title={`Why ${pet.name}`}>
            <p className="whitespace-pre-line text-ink leading-relaxed">
              {application.fitNarrative || "—"}
            </p>
          </Section>
        </div>

        {/* Right: status controls */}
        <ApplicationControls
          applicationId={application.id}
          status={application.status}
          decisionNotes={application.decisionNotes}
          petAdoptionFeeCents={pet.adoptionFeeCents}
          meetGreets={application.meetGreets.map((m) => ({
            id: m.id,
            scheduledAt: m.scheduledAt,
            mode: m.mode,
            location: m.location,
            videoUrl: m.videoUrl,
            status: m.status,
            notes: m.notes,
          }))}
        />
      </div>
    </div>
  );
}

function Section({
  title,
  children,
}: {
  title: string;
  children: React.ReactNode;
}) {
  return (
    <section className="rounded-3xl border border-ink/10 bg-cream-50 p-6">
      <h2 className="text-xs uppercase tracking-[0.16em] text-ink-muted">
        {title}
      </h2>
      <dl className="mt-4 flex flex-col gap-3 text-sm">{children}</dl>
    </section>
  );
}

function Row({
  label,
  children,
}: {
  label: string;
  children: React.ReactNode;
}) {
  return (
    <div className="grid grid-cols-[6.5rem_minmax(0,1fr)] gap-3 [overflow-wrap:anywhere] sm:grid-cols-[8rem_minmax(0,1fr)]">
      <dt className="text-ink-muted">{label}</dt>
      <dd className="text-ink">{children}</dd>
    </div>
  );
}

function yesNo(v: boolean | null | undefined) {
  if (v === true) return "Yes";
  if (v === false) return "No";
  return "—";
}
