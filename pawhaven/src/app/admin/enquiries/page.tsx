import Link from "next/link";
import { AlertTriangle, Inbox, Mail, Phone } from "lucide-react";
import { db } from "@/lib/db";
import { Badge } from "@/components/ui/badge";
import { EnquiryRow } from "@/components/admin/enquiry-row";
import {
  homeTypeLabel,
  hoursAloneLabel,
  contactMethodLabel,
  deliveryLabel,
  paymentMethodLabel,
} from "@/lib/puppy-pack-schema";

export const metadata = { title: "Enquiries" };
export const dynamic = "force-dynamic";

const TIMELINE_LABEL: Record<string, string> = {
  ASAP: "As soon as ready",
  MONTHS_1_3: "1–3 months",
  MONTHS_3_6: "3–6 months",
  JUST_LOOKING: "Still researching",
};

export default async function EnquiriesPage() {
  const [enquiries, undelivered] = await Promise.all([
    db.puppyEnquiry.findMany({
      include: { pet: { select: { name: true, slug: true, breedPrimary: true } } },
      orderBy: [{ handled: "asc" }, { createdAt: "desc" }],
      take: 200,
    }),
    db.puppyEnquiry.count({ where: { packEmailed: false } }),
  ]);

  const open = enquiries.filter((e) => !e.handled).length;

  return (
    <div className="container py-10 md:py-14">
      <header>
        <span className="text-xs uppercase tracking-[0.18em] text-ink-muted">
          Admin
        </span>
        <h1 className="mt-2 font-display text-4xl tracking-tight md:text-5xl">
          Puppy enquiries
        </h1>
        <p className="mt-2 text-sm text-ink-muted">
          {enquiries.length} total · {open} awaiting follow-up
        </p>
      </header>

      {/*
        Without this banner the failure is silent: the enquiry form tells the
        visitor we have their details, and we do — but if the mail provider is
        not configured, nobody is told, and the lead sits here unread.
      */}
      {undelivered > 0 ? (
        <div className="mt-8 flex items-start gap-3 rounded-3xl border border-terracotta bg-terracotta/10 p-5">
          <AlertTriangle className="mt-0.5 h-5 w-5 flex-shrink-0 text-terracotta-dark" />
          <div className="text-sm">
            <p className="font-semibold text-terracotta-dark">
              {undelivered}{" "}
              {undelivered === 1 ? "enquiry" : "enquiries"} never received their
              pack by email
            </p>
            <p className="mt-1 leading-relaxed text-ink-soft">
              The details were saved here, so nothing is lost — but those people
              are waiting on an email that was never sent. Set{" "}
              <code className="rounded bg-cream-200 px-1.5 py-0.5 text-xs">
                RESEND_API_KEY
              </code>{" "}
              to deliver automatically, and in the meantime reply to each of
              them by hand.
            </p>
          </div>
        </div>
      ) : null}

      {enquiries.length === 0 ? (
        <div className="mt-12 rounded-3xl border border-dashed border-ink/15 bg-cream-50 p-10 text-center">
          <Inbox className="mx-auto h-6 w-6 text-ink-muted" />
          <p className="mt-4 font-display text-2xl tracking-tight">
            No enquiries yet.
          </p>
          <p className="mt-2 text-sm text-ink-muted">
            They arrive from the request form on each puppy page.
          </p>
        </div>
      ) : (
        <ul className="mt-8 flex flex-col gap-3">
          {enquiries.map((e) => (
            <EnquiryRow key={e.id} id={e.id} handled={e.handled}>
              <div className="flex flex-wrap items-start justify-between gap-4">
                <div className="min-w-0">
                  <div className="flex flex-wrap items-center gap-2">
                    <h2 className="font-display text-xl tracking-tight">
                      {e.fullName}
                    </h2>
                    {!e.packEmailed ? (
                      <Badge variant="terracotta">Pack not emailed</Badge>
                    ) : null}
                    {e.handled ? <Badge variant="muted">Handled</Badge> : null}
                  </div>

                  <p className="mt-1 text-sm text-ink-muted">
                    Asking about{" "}
                    <Link
                      href={`/adopt/${e.pet.slug}`}
                      className="font-medium text-ink underline-offset-4 hover:underline"
                    >
                      {e.pet.name}
                    </Link>
                    {e.pet.breedPrimary ? ` · ${e.pet.breedPrimary}` : ""} ·{" "}
                    {new Intl.DateTimeFormat("en-US", {
                      dateStyle: "medium",
                      timeStyle: "short",
                    }).format(e.createdAt)}
                  </p>

                  <div className="mt-3 flex flex-wrap gap-x-5 gap-y-1 text-sm">
                    <a
                      href={`mailto:${e.email}`}
                      className="inline-flex items-center gap-1.5 text-ink-soft underline-offset-4 hover:underline"
                    >
                      <Mail className="h-3.5 w-3.5" />
                      {e.email}
                    </a>
                    <a
                      href={`tel:${e.phone.replace(/[^\d+]/g, "")}`}
                      className="inline-flex items-center gap-1.5 text-ink-soft underline-offset-4 hover:underline"
                    >
                      <Phone className="h-3.5 w-3.5" />
                      {e.phone}
                    </a>
                  </div>
                </div>
              </div>

              {/* The screening answers, which are the point of the form. */}
              <dl className="mt-4 grid gap-x-6 gap-y-2 border-t border-cream-200 pt-4 text-sm sm:grid-cols-2 lg:grid-cols-3">
                <Fact label="Address">
                  {e.addressLine1
                    ? [e.addressLine1, e.addressLine2, `${e.city}, ${e.state} ${e.postalCode}`]
                        .filter(Boolean)
                        .join(", ")
                    : `ZIP ${e.postalCode}`}
                </Fact>
                <Fact label="Home">{homeTypeLabel(e.homeType)}</Fact>
                <Fact label="Contact by">
                  {e.preferredContact ? contactMethodLabel(e.preferredContact) : "Not asked"}
                </Fact>
                <Fact label="Delivery">
                  {e.deliveryMethod ? deliveryLabel(e.deliveryMethod) : "Not asked"}
                </Fact>
                <Fact label="Pays by">
                  {e.paymentMethod ? paymentMethodLabel(e.paymentMethod) : "Not asked"}
                </Fact>
                <Fact label="Alone daily">{hoursAloneLabel(e.hoursAlone)}</Fact>
                <Fact label="Wants to pay">
                  {e.paymentPlan === "FULL" ? "In full" : "30% down payment"}
                </Fact>
                <Fact label="Timeline">
                  {TIMELINE_LABEL[e.timeline] ?? e.timeline}
                </Fact>
                <Fact label="Other pets">
                  {e.hasOtherPets ? (e.otherPetsDetail || "Yes") : "None"}
                </Fact>
                <Fact label="Children">
                  {e.hasChildren ? (e.childrenAges || "Yes") : "None"}
                </Fact>
                <Fact label="Owned breed before">
                  {e.ownedBreedBefore ? "Yes" : "No"}
                </Fact>
              </dl>

              {e.message ? (
                <p className="mt-4 rounded-2xl bg-cream-100 p-4 text-sm leading-relaxed text-ink-soft">
                  “{e.message}”
                </p>
              ) : null}
            </EnquiryRow>
          ))}
        </ul>
      )}
    </div>
  );
}

function Fact({
  label,
  children,
}: {
  label: string;
  children: React.ReactNode;
}) {
  return (
    <div>
      <dt className="text-xs uppercase tracking-[0.12em] text-ink-muted">
        {label}
      </dt>
      <dd className="mt-0.5">{children}</dd>
    </div>
  );
}
