import { HandHeart, Mail, MapPin, Phone } from "lucide-react";
import { db } from "@/lib/db";
import { Badge } from "@/components/ui/badge";

export const metadata = { title: "Fosters" };
export const dynamic = "force-dynamic";

const STATUS_BADGE: Record<
  string,
  { label: string; variant: "sage" | "warning" | "muted" }
> = {
  PENDING: { label: "Applied", variant: "warning" },
  ACTIVE: { label: "Active", variant: "sage" },
  ON_BREAK: { label: "On break", variant: "muted" },
  INACTIVE: { label: "Inactive", variant: "muted" },
};

export default async function FostersPage() {
  const [fosters, activeAssignments] = await Promise.all([
    db.fosterProfile.findMany({
      include: {
        user: true,
        assignments: {
          where: { status: "ACTIVE" },
          include: { pet: true },
        },
      },
      orderBy: { updatedAt: "desc" },
    }),
    db.fosterAssignment.count({ where: { status: "ACTIVE" } }),
  ]);

  const counts = {
    total: fosters.length,
    active: fosters.filter((f) => f.status === "ACTIVE").length,
    pending: fosters.filter((f) => f.status === "PENDING").length,
  };

  return (
    <div className="container py-10 md:py-14">
      <header>
        <span className="text-xs uppercase tracking-[0.18em] text-ink-muted">
          Admin
        </span>
        <h1 className="mt-2 font-display text-4xl tracking-tight md:text-5xl">
          Fosters
        </h1>
        <p className="mt-2 text-sm text-ink-muted">
          {counts.active} active · {counts.pending} pending · {activeAssignments}{" "}
          dog{activeAssignments === 1 ? "" : "s"} currently placed
        </p>
      </header>

      {fosters.length === 0 ? (
        <div className="mt-12 rounded-3xl border border-dashed border-ink/15 bg-cream-50 p-10 text-center">
          <HandHeart className="mx-auto h-6 w-6 text-ink-muted" />
          <p className="mt-4 font-display text-2xl tracking-tight">
            No fosters yet.
          </p>
          <p className="mt-2 text-sm text-ink-muted">
            Foster applications submitted via the public site will appear
            here once that flow is live.
          </p>
        </div>
      ) : (
        <ul className="mt-10 grid gap-4">
          {fosters.map((foster) => {
            const badge =
              STATUS_BADGE[foster.status] ?? STATUS_BADGE.INACTIVE;
            const u = foster.user;
            return (
              <li
                key={foster.id}
                className="flex flex-col gap-4 rounded-3xl border border-ink/10 bg-cream-50 p-5 md:flex-row md:items-center md:justify-between"
              >
                <div className="flex-1">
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
                    {u.city || u.state ? (
                      <span className="inline-flex items-center gap-1">
                        <MapPin className="h-3.5 w-3.5" />
                        {[u.city, u.state].filter(Boolean).join(", ")}
                      </span>
                    ) : null}
                  </div>
                  <div className="mt-3 flex flex-wrap items-center gap-3 text-xs">
                    <span className="text-ink-muted">
                      Capacity: {foster.capacity}
                    </span>
                    {foster.hasYard ? (
                      <Badge variant="sage">Yard</Badge>
                    ) : null}
                    {foster.hasOtherPets ? (
                      <Badge variant="muted">Other pets</Badge>
                    ) : null}
                  </div>
                  {foster.assignments.length > 0 ? (
                    <p className="mt-3 text-xs text-ink-muted">
                      Currently fostering:{" "}
                      <span className="text-ink">
                        {foster.assignments.map((a) => a.pet.name).join(", ")}
                      </span>
                    </p>
                  ) : null}
                </div>
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}
