import { Mail, Phone, Users } from "lucide-react";
import { db } from "@/lib/db";
import { Badge } from "@/components/ui/badge";

export const metadata = { title: "Volunteers" };
export const dynamic = "force-dynamic";

const STATUS_BADGE: Record<
  string,
  { label: string; variant: "sage" | "warning" | "muted" }
> = {
  APPLIED: { label: "Applied", variant: "warning" },
  ACTIVE: { label: "Active", variant: "sage" },
  INACTIVE: { label: "Inactive", variant: "muted" },
};

export default async function VolunteersPage() {
  const volunteers = await db.volunteer.findMany({
    include: { user: true, _count: { select: { shifts: true } } },
    orderBy: { updatedAt: "desc" },
  });

  return (
    <div className="container py-10 md:py-14">
      <header>
        <span className="text-xs uppercase tracking-[0.18em] text-ink-muted">
          Admin
        </span>
        <h1 className="mt-2 font-display text-4xl tracking-tight md:text-5xl">
          Volunteers
        </h1>
        <p className="mt-2 text-sm text-ink-muted">
          {volunteers.length} record{volunteers.length === 1 ? "" : "s"}
        </p>
      </header>

      {volunteers.length === 0 ? (
        <div className="mt-12 rounded-3xl border border-dashed border-ink/15 bg-cream-50 p-10 text-center">
          <Users className="mx-auto h-6 w-6 text-ink-muted" />
          <p className="mt-4 font-display text-2xl tracking-tight">
            No volunteers yet.
          </p>
          <p className="mt-2 text-sm text-ink-muted">
            Volunteer signups via the public form will land here.
          </p>
        </div>
      ) : (
        <ul className="mt-10 grid gap-4">
          {volunteers.map((v) => {
            const badge =
              STATUS_BADGE[v.status] ?? STATUS_BADGE.INACTIVE;
            const u = v.user;
            return (
              <li
                key={v.id}
                className="rounded-3xl border border-ink/10 bg-cream-50 p-5"
              >
                <div className="flex items-center gap-3">
                  <h2 className="font-display text-xl tracking-tight">
                    {u.name ?? u.email}
                  </h2>
                  <Badge variant={badge.variant}>{badge.label}</Badge>
                </div>
                <div className="mt-2 flex flex-wrap items-center gap-3 text-xs text-ink-muted">
                  <span className="inline-flex items-center gap-1">
                    <Mail className="h-3.5 w-3.5" /> {u.email}
                  </span>
                  {u.phone ? (
                    <span className="inline-flex items-center gap-1">
                      <Phone className="h-3.5 w-3.5" /> {u.phone}
                    </span>
                  ) : null}
                  <span>{v._count.shifts} shift{v._count.shifts === 1 ? "" : "s"}</span>
                </div>
                {v.skills.length > 0 ? (
                  <div className="mt-3 flex flex-wrap gap-1.5">
                    {v.skills.map((s) => (
                      <span
                        key={s}
                        className="rounded-full bg-cream-200 px-2.5 py-0.5 text-xs text-ink-muted"
                      >
                        {s}
                      </span>
                    ))}
                  </div>
                ) : null}
                {v.availability ? (
                  <p className="mt-3 text-sm text-ink-muted">
                    {v.availability}
                  </p>
                ) : null}
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}
