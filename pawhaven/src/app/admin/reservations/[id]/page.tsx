import Link from "next/link";
import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { ArrowLeft, Mail, Phone } from "lucide-react";
import { db } from "@/lib/db";
import { requireAdmin } from "@/lib/admin";
import { StatusPill } from "@/components/ui/status-pill";
import { ReservationPanel } from "@/components/admin/reservation-panel";
import { formatCurrency } from "@/lib/utils";
import {
  RESERVATION_STATE_LABEL,
  RESERVATION_STATE_TONE,
  reservationMoney,
} from "@/lib/reservations";

export const dynamic = "force-dynamic";

interface PageProps {
  params: Promise<{ id: string }>;
}

export async function generateMetadata({
  params,
}: PageProps): Promise<Metadata> {
  const { id } = await params;
  const reservation = await db.reservation.findUnique({
    where: { id },
    select: { reference: true, pet: { select: { name: true } } },
  });
  return {
    title: reservation
      ? `${reservation.reference} · ${reservation.pet.name}`
      : "Reservation",
  };
}

export default async function ReservationDetailPage({ params }: PageProps) {
  const admin = await requireAdmin();
  const { id } = await params;

  const reservation = await db.reservation.findUnique({
    where: { id },
    include: {
      pet: {
        select: {
          id: true,
          name: true,
          slug: true,
          breedPrimary: true,
          status: true,
          color: true,
        },
      },
      enquiry: { select: { id: true, createdAt: true, timeline: true } },
      confirmedBy: { select: { name: true, email: true } },
    },
  });

  if (!reservation) notFound();

  const money = reservationMoney(reservation);

  // Built from the timestamps rather than a separate log table — every entry
  // here is a column that already had to exist for the state machine to work.
  const timeline = [
    { at: reservation.createdAt, label: "Reservation opened" },
    reservation.detailsSentAt && {
      at: reservation.detailsSentAt,
      label: "Payment details sent to buyer",
    },
    reservation.proofSubmittedAt && {
      at: reservation.proofSubmittedAt,
      label: "Buyer reported payment",
    },
    reservation.rejectedAt && {
      at: reservation.rejectedAt,
      label: "Proof rejected",
    },
    reservation.depositPaidAt && {
      at: reservation.depositPaidAt,
      label: `Deposit confirmed${reservation.confirmedBy?.name ? ` by ${reservation.confirmedBy.name}` : ""}`,
    },
    reservation.balancePaidAt && {
      at: reservation.balancePaidAt,
      label: "Balance paid in full",
    },
    reservation.refundedAt && { at: reservation.refundedAt, label: "Deposit refunded" },
    reservation.cancelledAt && { at: reservation.cancelledAt, label: "Cancelled" },
  ]
    .filter((e): e is { at: Date; label: string } => Boolean(e))
    .sort((a, b) => a.at.getTime() - b.at.getTime());

  return (
    <div className="container py-10 md:py-14">
      <Link
        href="/admin/reservations"
        className="inline-flex items-center gap-1.5 text-sm text-ink-muted transition hover:text-ink"
      >
        <ArrowLeft className="h-4 w-4" />
        Reservations
      </Link>

      <header className="mt-4 flex flex-wrap items-start justify-between gap-4">
        <div>
          <p className="font-mono text-xs uppercase tracking-[0.16em] text-ink-muted">
            {reservation.reference}
          </p>
          <h1 className="mt-2 font-display text-4xl tracking-tight md:text-5xl">
            {reservation.pet.name}
          </h1>
          <p className="mt-1 text-sm text-ink-muted">
            {[reservation.pet.color, reservation.pet.breedPrimary]
              .filter(Boolean)
              .join(" · ")}
            {" · "}
            <Link
              href={`/adopt/${reservation.pet.slug}`}
              className="underline underline-offset-4 hover:text-ink"
            >
              public page
            </Link>
          </p>
        </div>
        <StatusPill tone={RESERVATION_STATE_TONE[reservation.state]}>
          {RESERVATION_STATE_LABEL[reservation.state]}
        </StatusPill>
      </header>

      <div className="mt-8 grid gap-6 lg:grid-cols-[1fr_400px]">
        <div className="space-y-6">
          {/* Money */}
          <section className="rounded-3xl border border-ink/10 bg-white p-6">
            <h2 className="font-display text-xl tracking-tight">
              What the buyer owes
            </h2>
            <dl className="mt-4 space-y-2.5 text-sm">
              <MoneyRow label="Puppy" value={money.puppyPriceCents} />
              {money.deliveryCents > 0 ? (
                <MoneyRow label="Ground delivery" value={money.deliveryCents} />
              ) : null}
              <div className="border-t border-ink/10 pt-2.5">
                <MoneyRow label="Total" value={money.totalCents} strong />
              </div>
              <MoneyRow
                label={money.full ? "Payment in full" : "Down payment (30%)"}
                value={money.depositCents}
                hint={
                  reservation.depositPaidAt
                    ? `paid ${reservation.depositPaidAt.toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" })}`
                    : "not yet received"
                }
              />
              <MoneyRow
                label="Balance at collection"
                value={money.balanceCents}
                hint={reservation.balancePaidAt ? "paid" : undefined}
              />
            </dl>

            {reservation.refundDeadlineAt ? (
              <p className="mt-5 rounded-2xl bg-cream-100 px-4 py-3 text-xs text-ink-soft">
                Deposit is refundable in full until{" "}
                <strong>
                  {reservation.refundDeadlineAt.toLocaleDateString("en-US", {
                    weekday: "long",
                    month: "long",
                    day: "numeric",
                  })}
                </strong>
                . This date was fixed when the deposit was confirmed and does
                not move.
              </p>
            ) : null}
          </section>

          {/* Buyer */}
          <section className="rounded-3xl border border-ink/10 bg-white p-6">
            <h2 className="font-display text-xl tracking-tight">Buyer</h2>
            <p className="mt-3 text-sm font-medium">{reservation.buyerName}</p>
            <div className="mt-2 space-y-1.5 text-sm text-ink-muted">
              <a
                href={`mailto:${reservation.buyerEmail}`}
                className="flex items-center gap-2 hover:text-ink"
              >
                <Mail className="h-3.5 w-3.5" />
                {reservation.buyerEmail}
              </a>
              {reservation.buyerPhone ? (
                <a
                  href={`tel:${reservation.buyerPhone}`}
                  className="flex items-center gap-2 hover:text-ink"
                >
                  <Phone className="h-3.5 w-3.5" />
                  {reservation.buyerPhone}
                </a>
              ) : null}
            </div>
            {reservation.enquiry ? (
              <p className="mt-4 text-xs text-ink-muted">
                Came from an enquiry on{" "}
                {reservation.enquiry.createdAt.toLocaleDateString("en-US", {
                  month: "long",
                  day: "numeric",
                  year: "numeric",
                })}
                .
              </p>
            ) : null}
          </section>

          {/* Timeline */}
          <section className="rounded-3xl border border-ink/10 bg-white p-6">
            <h2 className="font-display text-xl tracking-tight">History</h2>
            <ol className="mt-4 space-y-3">
              {timeline.map((entry, i) => (
                <li key={i} className="flex gap-3 text-sm">
                  <span className="mt-1.5 h-1.5 w-1.5 flex-shrink-0 rounded-full bg-ink/25" />
                  <div>
                    <p className="text-ink">{entry.label}</p>
                    <p className="text-xs text-ink-muted">
                      {entry.at.toLocaleDateString("en-US", {
                        month: "short",
                        day: "numeric",
                        year: "numeric",
                      })}{" "}
                      at{" "}
                      {entry.at.toLocaleTimeString("en-US", {
                        hour: "numeric",
                        minute: "2-digit",
                      })}
                    </p>
                  </div>
                </li>
              ))}
            </ol>
          </section>
        </div>

        <aside>
          <ReservationPanel
            reservation={{
              id: reservation.id,
              reference: reservation.reference,
              state: reservation.state,
              rail: reservation.rail,
              accountName: reservation.accountName,
              destination: reservation.destination,
              instructions: reservation.instructions,
              paymentReference: reservation.paymentReference,
              rejectionReason: reservation.rejectionReason,
            }}
            petName={reservation.pet.name}
            canConfirmMoney={admin.role === "ADMIN"}
          />
        </aside>
      </div>
    </div>
  );
}

function MoneyRow({
  label,
  value,
  hint,
  strong,
}: {
  label: string;
  value: number;
  hint?: string;
  strong?: boolean;
}) {
  return (
    <div className="flex items-baseline justify-between gap-4">
      <dt className={strong ? "font-medium text-ink" : "text-ink-muted"}>
        {label}
        {hint ? (
          <span className="ml-2 text-xs text-ink-muted">({hint})</span>
        ) : null}
      </dt>
      <dd
        className={
          strong
            ? "font-display text-lg tabular-nums"
            : "tabular-nums text-ink"
        }
      >
        {formatCurrency(value)}
      </dd>
    </div>
  );
}
