import Link from "next/link";
import {
  ArrowRight,
  ClipboardList,
  Inbox,
  PawPrint,
  Plus,
  Wallet,
} from "lucide-react";
import { db } from "@/lib/db";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { CLOSED_STATES, RESERVATION_STATE_LABEL } from "@/lib/reservations";

export const metadata = { title: "Overview" };

/**
 * The kennel's day at a glance, following the real sales pipeline:
 * lead (info-pack request) → reservation → deposit → paid in full.
 * Replaces a rescue dashboard (applications, medical hold, in foster).
 */
export default async function AdminHomePage() {
  const [petCounts, newLeadCount, openResCount, heldCount, recentLeads, liveReservations] =
    await Promise.all([
      db.pet.groupBy({ by: ["status"], _count: { _all: true } }),
      db.puppyEnquiry.count({ where: { handled: false } }),
      db.reservation.count({
        where: { state: { in: ["AWAITING_DETAILS", "DETAILS_SENT", "PROOF_SUBMITTED", "REJECTED"] } },
      }),
      db.reservation.count({ where: { state: "DEPOSIT_PAID" } }),
      db.puppyEnquiry.findMany({
        where: { handled: false },
        include: { pet: { select: { name: true, status: true } } },
        orderBy: { createdAt: "desc" },
        take: 5,
      }),
      db.reservation.findMany({
        where: { state: { notIn: CLOSED_STATES } },
        include: { pet: { select: { name: true } } },
        orderBy: { updatedAt: "desc" },
        take: 5,
      }),
    ]);

  const petByStatus = Object.fromEntries(
    petCounts.map((c) => [c.status, c._count._all]),
  );
  const available = petByStatus.AVAILABLE ?? 0;
  const reserved = petByStatus.PENDING ?? 0;
  const sold = petByStatus.ADOPTED ?? 0;
  const dateFmt = new Intl.DateTimeFormat("en-US", { month: "short", day: "numeric" });

  return (
    <div className="container py-10 md:py-14">
      <header className="flex flex-wrap items-end justify-between gap-6">
        <div>
          <span className="text-xs uppercase tracking-[0.18em] text-ink-muted">
            Admin
          </span>
          <h1 className="mt-2 font-display text-4xl tracking-tight md:text-5xl">
            Overview
          </h1>
          <p className="mt-2 text-sm text-ink-muted">
            New leads, reservations in progress and deposits held.
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <Link href="/admin/pets/new">
            <Button>
              <Plus className="h-4 w-4" /> Add a puppy
            </Button>
          </Link>
          <Link href="/admin/enquiries">
            <Button variant="outline">
              <Inbox className="h-4 w-4" /> Leads
              {newLeadCount > 0 ? (
                <Badge variant="terracotta">{newLeadCount}</Badge>
              ) : null}
            </Button>
          </Link>
        </div>
      </header>

      <section className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <Stat
          icon={PawPrint}
          label="Available puppies"
          value={available}
          hint={`${reserved} reserved · ${sold} gone home`}
        />
        <Stat
          icon={Inbox}
          label="New leads"
          value={newLeadCount}
          hint="Info-pack requests not followed up"
        />
        <Stat
          icon={ClipboardList}
          label="Open reservations"
          value={openResCount}
          hint="Waiting on details or a deposit"
        />
        <Stat
          icon={Wallet}
          label="Deposits held"
          value={heldCount}
          hint="Balance due at handover"
        />
      </section>

      <section className="mt-12 grid gap-8 lg:grid-cols-2">
        <Panel
          title="New leads"
          actionHref="/admin/enquiries"
          actionLabel="All leads"
          icon={Inbox}
        >
          {recentLeads.length === 0 ? (
            <p className="text-sm text-ink-muted">No new leads. Nice work.</p>
          ) : (
            <ul className="grid gap-3">
              {recentLeads.map((lead) => (
                <li key={lead.id}>
                  <Link
                    href="/admin/enquiries"
                    className="flex items-center justify-between gap-3 rounded-2xl border border-ink/10 bg-cream-50 px-4 py-3 transition hover:border-ink/25"
                  >
                    <div className="min-w-0">
                      <p className="truncate text-sm font-medium">
                        {lead.fullName} ·{" "}
                        <span className="text-ink-muted">for {lead.pet.name}</span>
                      </p>
                      <p className="text-xs text-ink-muted">
                        {dateFmt.format(lead.createdAt)} · {lead.email}
                      </p>
                    </div>
                    {lead.pet.status !== "AVAILABLE" ? (
                      <Badge variant="warning">Puppy taken</Badge>
                    ) : (
                      <ArrowRight className="h-4 w-4 flex-shrink-0 text-ink-muted" />
                    )}
                  </Link>
                </li>
              ))}
            </ul>
          )}
        </Panel>

        <Panel
          title="Reservations in progress"
          actionHref="/admin/reservations"
          actionLabel="All reservations"
          icon={Wallet}
        >
          {liveReservations.length === 0 ? (
            <p className="text-sm text-ink-muted">
              Nothing in progress. Start one from a lead.
            </p>
          ) : (
            <ul className="grid gap-3">
              {liveReservations.map((r) => (
                <li key={r.id}>
                  <Link
                    href={`/admin/reservations/${r.id}`}
                    className="flex items-center justify-between gap-3 rounded-2xl border border-ink/10 bg-cream-50 px-4 py-3 transition hover:border-ink/25"
                  >
                    <div className="min-w-0">
                      <p className="truncate text-sm font-medium">
                        {r.buyerName} ·{" "}
                        <span className="text-ink-muted">{r.pet.name}</span>
                      </p>
                      <p className="font-mono text-xs text-ink-muted">{r.reference}</p>
                    </div>
                    <Badge variant={r.state === "DEPOSIT_PAID" ? "sage" : "warning"}>
                      {RESERVATION_STATE_LABEL[r.state]}
                    </Badge>
                  </Link>
                </li>
              ))}
            </ul>
          )}
        </Panel>
      </section>
    </div>
  );
}

function Stat({
  icon: Icon,
  label,
  value,
  hint,
}: {
  icon: React.ElementType;
  label: string;
  value: number;
  hint?: string;
}) {
  return (
    <div className="rounded-3xl border border-ink/10 bg-cream-50 p-6">
      <div className="flex items-center justify-between">
        <span className="text-xs uppercase tracking-[0.16em] text-ink-muted">
          {label}
        </span>
        <span className="grid h-9 w-9 place-items-center rounded-full bg-cream-200 text-ink">
          <Icon className="h-4 w-4" aria-hidden />
        </span>
      </div>
      <p className="mt-4 font-display text-5xl tracking-tight">{value}</p>
      {hint ? <p className="mt-1 text-xs text-ink-muted">{hint}</p> : null}
    </div>
  );
}

function Panel({
  title,
  actionHref,
  actionLabel,
  icon: Icon,
  children,
}: {
  title: string;
  actionHref: string;
  actionLabel: string;
  icon: React.ElementType;
  children: React.ReactNode;
}) {
  return (
    <section className="rounded-3xl border border-ink/10 bg-cream-50 p-6 md:p-7">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <span className="grid h-9 w-9 place-items-center rounded-full bg-cream-200 text-ink">
            <Icon className="h-4 w-4" aria-hidden />
          </span>
          <h2 className="font-display text-xl tracking-tight">{title}</h2>
        </div>
        <Link
          href={actionHref}
          className="inline-flex items-center gap-1 text-sm text-ink-muted transition hover:text-ink"
        >
          {actionLabel} <ArrowRight className="h-3.5 w-3.5" />
        </Link>
      </div>
      <div className="mt-5">{children}</div>
    </section>
  );
}
