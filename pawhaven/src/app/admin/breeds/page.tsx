import Link from "next/link";
import type { Metadata } from "next";
import { ArrowDown, ArrowUp, CheckCircle2, Eye, EyeOff, Plus } from "lucide-react";
import { db } from "@/lib/db";
import { requireAdmin, can } from "@/lib/admin";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { moveBreed, setBreedPublished } from "./actions";
import { DeleteBreedButton } from "./delete-breed-button";

export const metadata: Metadata = { title: "Breeds" };
export const dynamic = "force-dynamic";

const usd = (cents: number) => `$${Math.round(cents / 100).toLocaleString("en-US")}`;

export default async function AdminBreedsPage({
  searchParams,
}: {
  searchParams: Promise<{ saved?: string }>;
}) {
  const admin = await requireAdmin();
  const sp = await searchParams;
  const canWrite = can(admin.role, "taxonomy:write");

  const [rows, counts] = await Promise.all([
    db.breedProgram.findMany({ orderBy: [{ sortOrder: "asc" }, { breed: "asc" }] }).catch(() => null),
    db.pet.groupBy({ by: ["breedPrimary", "status"], _count: { _all: true } }),
  ]);
  const countFor = (breed: string, status?: string) =>
    counts
      .filter((c) => c.breedPrimary === breed && (!status || c.status === status))
      .reduce((n, c) => n + c._count._all, 0);

  return (
    <div className="container py-10 md:py-14">
      <header className="flex flex-wrap items-end justify-between gap-6">
        <div>
          <span className="text-xs uppercase tracking-[0.18em] text-ink-muted">Admin · Breeds</span>
          <h1 className="mt-2 font-display text-4xl tracking-tight md:text-5xl">Breed programs</h1>
          <p className="mt-2 max-w-2xl text-sm text-ink-muted">
            Each breed gets a page at /breeds/…, a place in the menu, the breed filter and the FAQ. A puppy joins a breed when its
            “Primary breed” matches the name exactly.
          </p>
        </div>
        {canWrite ? (
          <Link href="/admin/breeds/new">
            <Button>
              <Plus className="h-4 w-4" /> Add breed
            </Button>
          </Link>
        ) : null}
      </header>

      {sp.saved ? (
        <p role="status" className="mt-6 inline-flex items-center gap-2 rounded-2xl bg-sage/20 px-4 py-2 text-sm text-sage-dark">
          <CheckCircle2 className="h-4 w-4" /> Saved — the site is updated.
        </p>
      ) : null}

      {rows === null ? (
        <p className="mt-8 rounded-2xl border border-amber-300 bg-amber-50 p-5 text-sm text-amber-900">
          The breeds table is not set up yet. It is created on the next deploy; until then the site uses the built-in breeds.
        </p>
      ) : (
        <ul className="mt-8 grid grid-cols-1 gap-3">
          {rows.map((b, i) => {
            const available = countFor(b.breed, "AVAILABLE");
            const total = countFor(b.breed);
            return (
              <li
                key={b.id}
                className="flex min-w-0 flex-col gap-4 rounded-3xl border border-ink/10 bg-cream-50 p-4 sm:p-5 md:flex-row md:items-center"
              >
                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <Link href={`/admin/breeds/${b.id}`} className="font-display text-2xl tracking-tight hover:underline">
                      {b.breed}
                    </Link>
                    {b.published ? <Badge variant="sage">On the site</Badge> : <Badge variant="muted">Hidden</Badge>}
                  </div>
                  <p className="mt-1 line-clamp-2 text-sm text-ink-muted md:truncate">{b.tagline}</p>
                  <p className="mt-2 text-xs text-ink-muted">
                    /breeds/{b.slug} · {available} available of {total} puppies · {usd(b.priceMinCents)}–{usd(b.priceMaxCents)} ·{" "}
                    {b.parentHealthTests.length} health tests
                  </p>
                </div>

                {canWrite ? (
                  <div className="flex flex-wrap items-center gap-2">
                    <form action={moveBreed.bind(null, b.id, -1)}>
                      <Button type="submit" variant="ghost" size="sm" disabled={i === 0} aria-label={`Move ${b.breed} up`}>
                        <ArrowUp className="h-4 w-4" />
                      </Button>
                    </form>
                    <form action={moveBreed.bind(null, b.id, 1)}>
                      <Button type="submit" variant="ghost" size="sm" disabled={i === rows.length - 1} aria-label={`Move ${b.breed} down`}>
                        <ArrowDown className="h-4 w-4" />
                      </Button>
                    </form>
                    <form action={setBreedPublished.bind(null, b.id, !b.published)}>
                      <Button type="submit" variant="outline" size="sm">
                        {b.published ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                        {b.published ? "Hide" : "Show"}
                      </Button>
                    </form>
                    <Link href={`/breeds/${b.slug}`} target="_blank">
                      <Button variant="ghost" size="sm">View</Button>
                    </Link>
                    <Link href={`/admin/breeds/${b.id}`}>
                      <Button variant="outline" size="sm">Edit</Button>
                    </Link>
                    <DeleteBreedButton id={b.id} breed={b.breed} disabled={total > 0} />
                  </div>
                ) : null}
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}
