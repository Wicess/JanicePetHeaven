import Link from "next/link";
import {
  ArrowRight,
  ClipboardList,
  HandHeart,
  Inbox,
  Mail,
  PawPrint,
  Plus,
  Stethoscope,
  Users,
} from "lucide-react";
import { db } from "@/lib/db";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";

export const metadata = { title: "Overview" };

const APP_STATUS_LABELS: Record<string, string> = {
  DRAFT: "Draft",
  SUBMITTED: "Submitted",
  UNDER_REVIEW: "Under review",
  APPROVED: "Approved",
  DECLINED: "Declined",
  ON_HOLD: "On hold",
  WITHDRAWN: "Withdrawn",
  COMPLETED: "Adopted",
};

export default async function AdminHomePage() {
  const [
    petCounts,
    appCounts,
    pendingApps,
    recentApps,
    longestStay,
  ] = await Promise.all([
    db.pet.groupBy({ by: ["status"], _count: { _all: true } }),
    db.application.groupBy({ by: ["status"], _count: { _all: true } }),
    db.application.count({
      where: { status: { in: ["SUBMITTED", "UNDER_REVIEW"] } },
    }),
    db.application.findMany({
      where: { status: { in: ["SUBMITTED", "UNDER_REVIEW"] } },
      include: { pet: true, applicant: true },
      orderBy: { submittedAt: "desc" },
      take: 5,
    }),
    db.pet.findMany({
      where: { status: "AVAILABLE" },
      orderBy: { intakeDate: "asc" },
      include: { media: { where: { isPrimary: true }, take: 1 } },
      take: 4,
    }),
  ]);

  const petByStatus = Object.fromEntries(
    petCounts.map((c) => [c.status, c._count._all]),
  );
  const totalPets = petCounts.reduce((s, c) => s + c._count._all, 0);
  const available = petByStatus.AVAILABLE ?? 0;
  const adopted = petByStatus.ADOPTED ?? 0;

  const appByStatus = Object.fromEntries(
    appCounts.map((c) => [c.status, c._count._all]),
  );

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
            Today&apos;s pulse on intake, adoption, and care.
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <Link href="/admin/pets/new">
            <Button>
              <Plus className="h-4 w-4" /> New intake
            </Button>
          </Link>
          <Link href="/admin/applications">
            <Button variant="outline">
              <Inbox className="h-4 w-4" /> Review queue
              {pendingApps > 0 ? (
                <Badge variant="terracotta">{pendingApps}</Badge>
              ) : null}
            </Button>
          </Link>
        </div>
      </header>

      <section className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <Stat
          icon={PawPrint}
          label="Pets in system"
          value={totalPets}
          hint={`${available} available · ${adopted} adopted`}
        />
        <Stat
          icon={Mail}
          label="Open applications"
          value={pendingApps}
          hint={`${appByStatus.APPROVED ?? 0} approved this period`}
        />
        <Stat
          icon={Stethoscope}
          label="Medical hold"
          value={petByStatus.MEDICAL_HOLD ?? 0}
          hint="Pets in treatment"
        />
        <Stat
          icon={HandHeart}
          label="In foster"
          value={petByStatus.FOSTERED ?? 0}
          hint="Currently placed"
        />
      </section>

      <section className="mt-12 grid gap-8 lg:grid-cols-2">
        <Panel
          title="Review queue"
          actionHref="/admin/applications"
          actionLabel="Open queue"
          icon={ClipboardList}
        >
          {recentApps.length === 0 ? (
            <p className="text-sm text-ink-muted">No applications waiting.</p>
          ) : (
            <ul className="grid gap-3">
              {recentApps.map((app) => (
                <li
                  key={app.id}
                  className="flex items-center justify-between gap-3 rounded-2xl border border-ink/10 bg-cream-50 px-4 py-3"
                >
                  <div className="min-w-0">
                    <p className="truncate text-sm font-medium">
                      {app.applicant.name ?? app.applicant.email} ·{" "}
                      <span className="text-ink-muted">
                        for {app.pet.name}
                      </span>
                    </p>
                    <p className="text-xs text-ink-muted">
                      {app.submittedAt
                        ? new Intl.DateTimeFormat("en-US", {
                            month: "short",
                            day: "numeric",
                            year: "numeric",
                          }).format(app.submittedAt)
                        : "—"}
                    </p>
                  </div>
                  <Badge variant="warning">
                    {APP_STATUS_LABELS[app.status] ?? app.status}
                  </Badge>
                </li>
              ))}
            </ul>
          )}
        </Panel>

        <Panel
          title="Longest waiting"
          actionHref="/admin/pets?sort=longest"
          actionLabel="See all"
          icon={Users}
        >
          {longestStay.length === 0 ? (
            <p className="text-sm text-ink-muted">
              No available pets right now.
            </p>
          ) : (
            <ul className="grid gap-3">
              {longestStay.map((pet) => {
                const days = Math.max(
                  1,
                  Math.floor(
                    (Date.now() - pet.intakeDate.getTime()) /
                      (1000 * 60 * 60 * 24),
                  ),
                );
                return (
                  <li
                    key={pet.id}
                    className="flex items-center justify-between gap-3 rounded-2xl border border-ink/10 bg-cream-50 px-4 py-3"
                  >
                    <div className="flex items-center gap-3">
                      <div className="grid h-10 w-10 place-items-center rounded-full bg-cream-200 font-display text-sm">
                        {pet.name[0]}
                      </div>
                      <div>
                        <p className="text-sm font-medium">{pet.name}</p>
                        <p className="text-xs text-ink-muted">
                          {[pet.breedPrimary, pet.breedSecondary]
                            .filter(Boolean)
                            .join(" · ") || "Mixed"}
                        </p>
                      </div>
                    </div>
                    <span className="text-sm text-ink-muted">
                      {days}d here
                    </span>
                  </li>
                );
              })}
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
