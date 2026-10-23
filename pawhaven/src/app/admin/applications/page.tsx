import Link from "next/link";
import { Mail, Phone } from "lucide-react";
import { db } from "@/lib/db";
import { Badge } from "@/components/ui/badge";

export const metadata = { title: "Applications" };
export const dynamic = "force-dynamic";

interface ColumnDef {
  key: "SUBMITTED" | "UNDER_REVIEW" | "APPROVED" | "ON_HOLD" | "DECLINED" | "COMPLETED";
  label: string;
  tone: "warning" | "sage" | "muted" | "terracotta";
  hint?: string;
}

const COLUMNS: ColumnDef[] = [
  { key: "SUBMITTED", label: "New", tone: "warning", hint: "Just submitted" },
  { key: "UNDER_REVIEW", label: "Reviewing", tone: "warning" },
  { key: "APPROVED", label: "Approved", tone: "sage" },
  { key: "ON_HOLD", label: "On hold", tone: "muted" },
  { key: "DECLINED", label: "Declined", tone: "muted" },
  { key: "COMPLETED", label: "Adopted", tone: "sage" },
];

export default async function AdminApplicationsPage() {
  const applications = await db.application.findMany({
    where: { status: { in: COLUMNS.map((c) => c.key) } },
    include: {
      pet: { include: { media: { where: { isPrimary: true }, take: 1 } } },
      applicant: true,
    },
    orderBy: [{ submittedAt: "desc" }, { updatedAt: "desc" }],
    take: 200,
  });

  const grouped: Record<ColumnDef["key"], typeof applications> = {
    SUBMITTED: [],
    UNDER_REVIEW: [],
    APPROVED: [],
    ON_HOLD: [],
    DECLINED: [],
    COMPLETED: [],
  };
  for (const app of applications) {
    const k = app.status as ColumnDef["key"];
    if (grouped[k]) grouped[k].push(app);
  }

  return (
    <div className="container py-10 md:py-14">
      <header>
        <span className="text-xs uppercase tracking-[0.18em] text-ink-muted">
          Admin
        </span>
        <h1 className="mt-2 font-display text-4xl tracking-tight md:text-5xl">
          Adoption applications
        </h1>
        <p className="mt-2 text-sm text-ink-muted">
          {applications.length} active record
          {applications.length === 1 ? "" : "s"}
        </p>
      </header>

      <div className="mt-10 grid gap-4 lg:grid-cols-3 xl:grid-cols-6">
        {COLUMNS.map((col) => {
          const items = grouped[col.key];
          return (
            <section
              key={col.key}
              className="flex min-h-[9rem] flex-col gap-3 md:min-h-[20rem] rounded-3xl border border-ink/10 bg-cream-50 p-4"
            >
              <header className="flex items-center justify-between">
                <div>
                  <h2 className="font-display text-base tracking-tight">
                    {col.label}
                  </h2>
                  {col.hint ? (
                    <p className="text-[11px] text-ink-muted">{col.hint}</p>
                  ) : null}
                </div>
                <Badge variant={col.tone}>{items.length}</Badge>
              </header>

              <ul className="flex flex-col gap-2">
                {items.length === 0 ? (
                  <li className="rounded-2xl border border-dashed border-ink/15 bg-cream-100/40 px-4 py-6 text-center text-xs text-ink-muted">
                    Empty
                  </li>
                ) : null}
                {items.map((app) => (
                  <li key={app.id}>
                    <Link
                      href={`/admin/applications/${app.id}`}
                      className="group block rounded-2xl border border-ink/10 bg-cream-50 p-3 transition hover:-translate-y-0.5 hover:border-ink/30"
                    >
                      <div className="flex items-start justify-between gap-2">
                        <div className="min-w-0">
                          <p className="truncate text-sm font-medium">
                            {app.applicant.name ?? app.applicant.email}
                          </p>
                          <p className="truncate text-xs text-ink-muted">
                            for {app.pet.name}
                          </p>
                        </div>
                        <span className="text-[11px] text-ink-muted">
                          {app.submittedAt
                            ? new Intl.DateTimeFormat("en-US", {
                                month: "short",
                                day: "numeric",
                              }).format(app.submittedAt)
                            : "—"}
                        </span>
                      </div>
                      {app.fitNarrative ? (
                        <p className="mt-2 line-clamp-2 text-xs text-ink-muted">
                          {app.fitNarrative}
                        </p>
                      ) : null}
                      <div className="mt-2 flex flex-wrap items-center gap-2 text-[11px] text-ink-muted">
                        {app.applicant.email ? (
                          <span className="inline-flex items-center gap-1">
                            <Mail className="h-3 w-3" />
                            {app.applicant.email}
                          </span>
                        ) : null}
                        {app.applicant.phone ? (
                          <span className="inline-flex items-center gap-1">
                            <Phone className="h-3 w-3" />
                            {app.applicant.phone}
                          </span>
                        ) : null}
                      </div>
                    </Link>
                  </li>
                ))}
              </ul>
            </section>
          );
        })}
      </div>
    </div>
  );
}
