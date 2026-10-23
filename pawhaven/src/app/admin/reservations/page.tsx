import Link from "next/link";
import type { Metadata } from "next";
import type { Prisma, ReservationState } from "@prisma/client";
import { CalendarClock, HandCoins, Wallet } from "lucide-react";
import { db } from "@/lib/db";
import { requireAdmin } from "@/lib/admin";
import { StatusPill } from "@/components/ui/status-pill";
import { formatCurrency, cn } from "@/lib/utils";
import {
  CONFIRMED_VALUE_STATES,
  daysUntil,
  RESERVATION_STATE_LABEL,
  RESERVATION_STATE_TONE,
  reservationMoney,
} from "@/lib/reservations";

export const metadata: Metadata = { title: "Reservations" };
export const dynamic = "force-dynamic";

const PAGE_SIZE = 50;

/**
 * Tabs are grouped by what the operator does next, not one-per-enum. "Needs
 * you" is the whole point of the screen — a reservation sitting in
 * PROOF_SUBMITTED is money waiting to be checked.
 */
const TABS = {
  all: { label: "All", states: null },
  needs_you: {
    label: "Needs you",
    states: ["AWAITING_DETAILS", "PROOF_SUBMITTED"] as ReservationState[],
  },
  waiting: {
    label: "Waiting on buyer",
    states: ["DETAILS_SENT", "REJECTED"] as ReservationState[],
  },
  held: {
    label: "Deposit paid",
    states: ["DEPOSIT_PAID"] as ReservationState[],
  },
  closed: {
    label: "Closed",
    states: ["BALANCE_PAID", "CANCELLED", "REFUNDED"] as ReservationState[],
  },
} as const;

type TabKey = keyof typeof TABS;

function isTabKey(v: string | undefined): v is TabKey {
  return v != null && v in TABS;
}

function whereFor(tab: TabKey): Prisma.ReservationWhereInput {
  const states = TABS[tab].states;
  return states ? { state: { in: [...states] } } : {};
}

interface PageProps {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}

export default async function ReservationsPage({ searchParams }: PageProps) {
  await requireAdmin();

  const sp = await searchParams;
  const rawTab = Array.isArray(sp.tab) ? sp.tab[0] : sp.tab;
  const tab: TabKey = isTabKey(rawTab) ? rawTab : "all";

  // One parallel batch: rows, every tab count, and the money roll-ups. Fetching
  // counts serially after rows is the classic way to make this page slow.
  const [rows, counts, confirmed, closingSoon] = await Promise.all([
    db.reservation.findMany({
      where: whereFor(tab),
      include: {
        pet: { select: { name: true, slug: true, breedPrimary: true } },
      },
      orderBy: [{ createdAt: "desc" }],
      take: PAGE_SIZE,
    }),
    Promise.all(
      (Object.keys(TABS) as TabKey[]).map(async (key) => ({
        key,
        count: await db.reservation.count({ where: whereFor(key) }),
      })),
    ),
    db.reservation.aggregate({
      where: { state: { in: CONFIRMED_VALUE_STATES } },
      _sum: { depositCents: true },
      _count: true,
    }),
    db.reservation.count({
      where: {
        state: "DEPOSIT_PAID",
        refundDeadlineAt: {
          gte: new Date(),
          lte: new Date(Date.now() + 3 * 24 * 60 * 60 * 1000),
        },
      },
    }),
  ]);

  const countFor = (key: TabKey) =>
    counts.find((c) => c.key === key)?.count ?? 0;

  const buildHref = (next: Partial<Record<string, string>>) => {
    const params = new URLSearchParams();
    const merged = { tab, ...next };
    // Defaults are omitted so shared links stay clean.
    if (merged.tab && merged.tab !== "all") params.set("tab", merged.tab);
    const qs = params.toString();
    return qs ? `/admin/reservations?${qs}` : "/admin/reservations";
  };

  return (
    <div className="container py-10 md:py-14">
      <header>
        <span className="text-xs uppercase tracking-[0.18em] text-ink-muted">
          Admin
        </span>
        <h1 className="mt-2 font-display text-4xl tracking-tight md:text-5xl">
          Reservations &amp; deposits
        </h1>
        <p className="mt-2 text-sm text-ink-muted">
          Every puppy held against a deposit, and every deposit still being
          chased.
        </p>
      </header>

      {/* Money in. Deliberately counts only confirmed deposits — see
          CONFIRMED_VALUE_STATES. A tile that counted reservations created
          would be counting hope. */}
      <div className="mt-8 grid grid-cols-2 gap-3 sm:grid-cols-3 sm:gap-4 [&>*:last-child]:col-span-2 sm:[&>*:last-child]:col-span-1">
        <StatTile
          icon={<Wallet className="h-4 w-4" />}
          value={formatCurrency(confirmed._sum.depositCents ?? 0)}
          label="Deposits confirmed"
          sub={`${confirmed._count} reservation${confirmed._count === 1 ? "" : "s"}`}
          href={buildHref({ tab: "held" })}
        />
        <StatTile
          icon={<HandCoins className="h-4 w-4" />}
          value={String(countFor("needs_you"))}
          label="Needs you"
          sub="Unsent details or unchecked proof"
          href={buildHref({ tab: "needs_you" })}
          tone={countFor("needs_you") > 0 ? "attention" : "default"}
        />
        <StatTile
          icon={<CalendarClock className="h-4 w-4" />}
          value={String(closingSoon)}
          label="Refund window closing"
          sub="Within 3 days"
          href={buildHref({ tab: "held" })}
          tone={closingSoon > 0 ? "attention" : "default"}
        />
      </div>

      {/* Tabs are links, not state. The URL is the only store. */}
      <nav className="mt-8 flex flex-wrap gap-2">
        {(Object.keys(TABS) as TabKey[]).map((key) => (
          <Link
            key={key}
            href={buildHref({ tab: key })}
            className={cn(
              "inline-flex items-center gap-2 rounded-full px-3.5 py-1.5 text-sm transition",
              key === tab
                ? "bg-ink text-cream-50"
                : "border border-ink/15 text-ink hover:border-ink/40",
            )}
          >
            {TABS[key].label}
            <span
              className={cn(
                "text-xs",
                key === tab ? "text-cream-50/70" : "text-ink-muted",
              )}
            >
              {countFor(key)}
            </span>
          </Link>
        ))}
      </nav>

      {rows.length === 0 ? (
        <div className="mt-10 rounded-3xl border border-dashed border-ink/15 bg-cream-50 p-10 text-center">
          <Wallet className="mx-auto h-6 w-6 text-ink-muted" />
          <p className="mt-4 font-display text-2xl tracking-tight">
            Nothing here.
          </p>
          <p className="mt-2 text-sm text-ink-muted">
            {tab === "all"
              ? "Reservations appear once you start one from an enquiry."
              : "No reservations in this state right now."}
          </p>
        </div>
      ) : (
        <>
          {/* lg+ : table */}
          <div className="mt-8 hidden overflow-hidden rounded-3xl border border-ink/10 bg-white lg:block">
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b border-ink/10 text-left">
                    <Th>Reference</Th>
                    <Th>Puppy</Th>
                    <Th>Buyer</Th>
                    <Th>State</Th>
                    <Th align="right">Deposit</Th>
                    <Th align="right">Balance</Th>
                    <Th>Refund window</Th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-ink/8">
                  {rows.map((r) => {
                    const money = reservationMoney(r);
                    return (
                      <tr
                        key={r.id}
                        className="transition hover:bg-cream-50"
                      >
                        <td className="px-4 py-3">
                          <Link
                            href={`/admin/reservations/${r.id}`}
                            className="font-mono text-xs font-medium text-teal-dark hover:underline"
                          >
                            {r.reference}
                          </Link>
                        </td>
                        <td className="px-4 py-3">{r.pet.name}</td>
                        <td className="px-4 py-3">
                          <div>{r.buyerName}</div>
                          <div className="text-xs text-ink-muted">
                            {r.buyerEmail}
                          </div>
                        </td>
                        <td className="px-4 py-3">
                          <StatusPill tone={RESERVATION_STATE_TONE[r.state]}>
                            {RESERVATION_STATE_LABEL[r.state]}
                          </StatusPill>
                        </td>
                        <td className="px-4 py-3 text-right tabular-nums">
                          {formatCurrency(money.depositCents)}
                        </td>
                        <td className="px-4 py-3 text-right tabular-nums text-ink-muted">
                          {formatCurrency(money.balanceCents)}
                        </td>
                        <td className="px-4 py-3">
                          <RefundWindow date={r.refundDeadlineAt} />
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>

          {/* < lg : the same data as cards */}
          <ul className="mt-8 space-y-3 lg:hidden">
            {rows.map((r) => {
              const money = reservationMoney(r);
              return (
                <li
                  key={r.id}
                  className="rounded-3xl border border-ink/10 bg-white p-5"
                >
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <p className="font-mono text-xs text-ink-muted">
                        {r.reference}
                      </p>
                      <p className="mt-1 font-display text-xl tracking-tight">
                        {r.pet.name}
                      </p>
                      <p className="text-sm text-ink-muted">{r.buyerName}</p>
                    </div>
                    <StatusPill tone={RESERVATION_STATE_TONE[r.state]}>
                      {RESERVATION_STATE_LABEL[r.state]}
                    </StatusPill>
                  </div>

                  <div className="mt-4 flex items-baseline gap-4">
                    <div>
                      <p className="font-display text-2xl tabular-nums">
                        {formatCurrency(money.depositCents)}
                      </p>
                      <p className="text-xs text-ink-muted">deposit</p>
                    </div>
                    <div>
                      <p className="text-sm tabular-nums text-ink-muted">
                        {formatCurrency(money.balanceCents)}
                      </p>
                      <p className="text-xs text-ink-muted">balance</p>
                    </div>
                  </div>

                  <div className="mt-3">
                    <RefundWindow date={r.refundDeadlineAt} />
                  </div>

                  {/* Always visible, ≥44px, per the responsive law. */}
                  <Link
                    href={`/admin/reservations/${r.id}`}
                    className="mt-4 flex min-h-[44px] items-center justify-center rounded-full bg-ink px-4 text-sm font-medium text-cream-50"
                  >
                    Open
                  </Link>
                </li>
              );
            })}
          </ul>
        </>
      )}
    </div>
  );
}

function Th({
  children,
  align = "left",
}: {
  children: React.ReactNode;
  align?: "left" | "right";
}) {
  return (
    <th
      className={cn(
        "px-4 py-3 text-[11px] font-medium uppercase tracking-[0.14em] text-ink-muted",
        align === "right" && "text-right",
      )}
    >
      {children}
    </th>
  );
}

function RefundWindow({ date }: { date: Date | null }) {
  if (!date) return <span className="text-xs text-ink-muted">—</span>;
  const days = daysUntil(date);
  if (days < 0)
    return <span className="text-xs text-ink-muted">Closed</span>;
  return (
    <span
      className={cn(
        "text-xs",
        days <= 3 ? "font-medium text-terracotta-dark" : "text-ink-muted",
      )}
    >
      {days === 0 ? "Closes today" : `${days} day${days === 1 ? "" : "s"} left`}
    </span>
  );
}

function StatTile({
  icon,
  value,
  label,
  sub,
  href,
  tone = "default",
}: {
  icon: React.ReactNode;
  value: string;
  label: string;
  sub: string;
  href: string;
  tone?: "default" | "attention";
}) {
  // The number and the way to act on it are the same control.
  return (
    <Link
      href={href}
      className={cn(
        "group rounded-3xl border bg-white p-5 transition hover:border-ink/30",
        tone === "attention"
          ? "border-terracotta/40"
          : "border-ink/10",
      )}
    >
      <span
        className={cn(
          "inline-flex h-8 w-8 items-center justify-center rounded-xl",
          tone === "attention"
            ? "bg-terracotta/15 text-terracotta-dark"
            : "bg-cream-200 text-ink-muted",
        )}
      >
        {icon}
      </span>
      <p className="mt-2 font-display text-2xl tracking-tight tabular-nums sm:mt-3 sm:text-3xl">
        {value}
      </p>
      <p className="text-sm text-ink">{label}</p>
      <p className="mt-0.5 text-xs text-ink-muted">{sub}</p>
    </Link>
  );
}
