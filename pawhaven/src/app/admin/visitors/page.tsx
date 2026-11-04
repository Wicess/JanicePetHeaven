import Link from "next/link";
import type { Metadata } from "next";
import type { Prisma } from "@prisma/client";
import { ChevronLeft, ChevronRight, Search } from "lucide-react";
import { db } from "@/lib/db";
import { requireAdmin } from "@/lib/admin";
import { classifyChannel, CHANNEL_LABEL } from "@/lib/analytics/channel";
import { AutoRefresh } from "@/components/admin/auto-refresh";
import { Card, PageHeader } from "@/components/admin/analytics/ui";
import { cn } from "@/lib/utils";

export const metadata: Metadata = { title: "Visitors" };
export const dynamic = "force-dynamic";

const PAGE_SIZE = 50;
const WINDOWS = {
  all: "All",
  new: "New · 24h",
  active: "Active · 24h",
  returning: "Returning",
  enquired: "Enquired",
  reserved: "Reserved",
  email: "Known email",
  bots: "Likely bots",
} as const;
type Win = keyof typeof WINDOWS;

const ago = (d: Date) => {
  const s = Math.round((Date.now() - d.getTime()) / 1000);
  if (s < 60) return "just now";
  if (s < 3600) return `${Math.round(s / 60)}m ago`;
  if (s < 86400) return `${Math.round(s / 3600)}h ago`;
  return `${Math.round(s / 86400)}d ago`;
};
const flag = (cc: string | null) =>
  cc && /^[A-Z]{2}$/.test(cc) ? String.fromCodePoint(...[...cc].map((c) => 0x1f1a5 + c.charCodeAt(0))) : "🌐";

export default async function VisitorsPage({ searchParams }: { searchParams: Promise<{ win?: string; q?: string; page?: string }> }) {
  await requireAdmin();
  const sp = await searchParams;
  const win = (sp.win && sp.win in WINDOWS ? sp.win : "all") as Win;
  const q = (sp.q ?? "").trim();
  const page = Math.max(1, Number(sp.page) || 1);
  const day = new Date(Date.now() - 86_400_000);

  // Real people only: no likely bots, and none of the team's own (Cameroon) traffic.
  const humans: Prisma.VisitorWhereInput = { isLikelyBot: false, OR: [{ country: null }, { country: { not: "CM" } }] };
  const winWhere: Record<Win, Prisma.VisitorWhereInput> = {
    all: humans,
    new: { ...humans, firstSeenAt: { gte: day } },
    active: { ...humans, lastSeenAt: { gte: day } },
    returning: { ...humans, sessionCount: { gt: 1 } },
    enquired: { ...humans, firstEnquiryAt: { not: null } },
    reserved: { firstReservationAt: { not: null } },
    email: { ...humans, email: { not: null } },
    bots: { isLikelyBot: true },
  };
  const where: Prisma.VisitorWhereInput = {
    AND: [
      winWhere[win],
      q
        ? {
            OR: [
              { email: { contains: q, mode: "insensitive" } },
              ...(/^[a-z]{2}$/i.test(q) ? [{ country: q.toUpperCase() }] : []),
              { city: { contains: q, mode: "insensitive" } },
              { firstRefererDomain: { contains: q, mode: "insensitive" } },
              { firstUtmCampaign: { contains: q, mode: "insensitive" } },
            ],
          }
        : {},
    ],
  };

  const counts = await Promise.all((Object.keys(WINDOWS) as Win[]).map((w) => db.visitor.count({ where: winWhere[w] })));
  const countOf = Object.fromEntries((Object.keys(WINDOWS) as Win[]).map((w, i) => [w, counts[i]])) as Record<Win, number>;
  const [rows, total] = await Promise.all([
    db.visitor.findMany({ where, orderBy: { lastSeenAt: "desc" }, take: PAGE_SIZE, skip: (page - 1) * PAGE_SIZE }),
    db.visitor.count({ where }),
  ]);
  const pages = Math.max(1, Math.ceil(total / PAGE_SIZE));
  const href = (o: Partial<{ win: string; q: string; page: number }>) => {
    const p = new URLSearchParams();
    const w = o.win ?? win;
    if (w !== "all") p.set("win", w);
    const qq = o.q ?? q;
    if (qq) p.set("q", qq);
    if (o.page && o.page > 1) p.set("page", String(o.page));
    const s = p.toString();
    return `/admin/visitors${s ? `?${s}` : ""}`;
  };

  return (
    <div className="mx-auto max-w-[1400px] px-4 py-8 sm:px-6 lg:px-8 lg:py-10">
      <AutoRefresh intervalSeconds={45} idleAfterSeconds={60} />
      <PageHeader
        eyebrow="Admin · Visitors"
        title="Visitors"
        description="One row per browser, stitched across visits. Location comes from Vercel's network, not a third-party script."
      />

      <div className="mt-6 grid grid-cols-2 gap-2 sm:grid-cols-4 xl:grid-cols-8">
        {(Object.keys(WINDOWS) as Win[]).map((w) => (
          <Link
            key={w}
            href={href({ win: w, page: 1 })}
            aria-current={w === win ? "page" : undefined}
            className={cn(
              "rounded-lg bg-cream-50 p-2.5 ring-1 transition hover:ring-teal/40",
              w === win ? "ring-2 ring-teal" : "ring-ink/10",
            )}
          >
            <p className="text-xl font-extrabold tabular-nums text-ink">{countOf[w].toLocaleString("en-US")}</p>
            <p className="text-[11px] font-medium text-ink-muted">{WINDOWS[w]}</p>
          </Link>
        ))}
      </div>

      <form action="/admin/visitors" className="mt-4 flex gap-2">
        {win !== "all" ? <input type="hidden" name="win" value={win} /> : null}
        <div className="relative flex-1 sm:max-w-md">
          <Search className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-ink-muted/80" />
          <input
            name="q"
            defaultValue={q}
            placeholder="Email, city, country code, referrer, campaign…"
            className="h-10 w-full rounded-lg border border-ink/10 bg-cream-50 pl-9 pr-3 text-sm focus:border-teal/50 focus:outline-none focus:ring-2 focus:ring-teal/15"
          />
        </div>
        <button className="h-10 rounded-lg bg-ink px-4 text-sm font-semibold text-white hover:bg-ink-soft">Search</button>
      </form>

      <Card className="mt-4" bodyClassName="p-0">
        {rows.length === 0 ? (
          <p className="p-6 text-sm text-ink-muted/80">No visitors match.</p>
        ) : (
          <>
            {/* Desktop table */}
            <table className="hidden w-full text-sm md:table">
              <thead className="bg-cream-100/80 text-left text-[10px] font-bold uppercase tracking-wider text-ink-muted/80">
                <tr>
                  <th className="px-5 py-2.5">Visitor</th>
                  <th className="px-5 py-2.5">Location</th>
                  <th className="px-5 py-2.5">Device</th>
                  <th className="px-5 py-2.5">First came from</th>
                  <th className="px-5 py-2.5 text-right">Visits · views</th>
                  <th className="px-5 py-2.5 text-right">Last seen</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-ink/[0.06]">
                {rows.map((v) => {
                  const ch = classifyChannel({ refererDomain: v.firstRefererDomain, utmSource: v.firstUtmSource, utmMedium: v.firstUtmMedium });
                  return (
                    <tr key={v.id} className="hover:bg-cream-100/70">
                      <td className="px-5 py-3">
                        <Link href={`/admin/visitors/${v.id}`} className="font-semibold text-ink hover:text-teal">
                          {v.email ?? `Visitor ${v.visitorId.slice(0, 6)}`}
                        </Link>
                        <div className="mt-0.5 flex flex-wrap gap-1">
                          {v.firstEnquiryAt ? <Tag tone="amber">Enquired</Tag> : null}
                          {v.firstReservationAt ? <Tag tone="emerald">Reserved</Tag> : null}
                          {v.newsletterSubAt ? <Tag tone="sky">Subscriber</Tag> : null}
                          {v.isLikelyBot ? <Tag tone="zinc">Likely bot</Tag> : null}
                        </div>
                      </td>
                      <td className="px-5 py-3 text-ink-soft">
                        {flag(v.country)} {[v.city, v.region].filter(Boolean).join(", ") || v.country || "Unknown"}
                      </td>
                      <td className="px-5 py-3 capitalize text-ink-muted">
                        {v.device} · {v.browser} · {v.os}
                      </td>
                      <td className="max-w-[220px] px-5 py-3 text-ink-muted">
                        <p className="truncate">{v.firstUtmSource ? `${v.firstUtmSource}${v.firstUtmCampaign ? ` · ${v.firstUtmCampaign}` : ""}` : (v.firstRefererDomain ?? CHANNEL_LABEL[ch])}</p>
                        <p className="truncate text-xs text-ink-muted/80">{v.firstLandingPage}</p>
                      </td>
                      <td className="px-5 py-3 text-right tabular-nums text-ink-soft">
                        {v.sessionCount} · {v.pageviews}
                      </td>
                      <td className="px-5 py-3 text-right text-xs text-ink-muted">{ago(v.lastSeenAt)}</td>
                    </tr>
                  );
                })}
              </tbody>
            </table>

            {/* Mobile cards */}
            <ul className="divide-y divide-ink/[0.06] md:hidden">
              {rows.map((v) => (
                <li key={v.id}>
                  <Link href={`/admin/visitors/${v.id}`} className="block p-4 hover:bg-cream-100">
                    <div className="flex items-start justify-between gap-3">
                      <p className="min-w-0 truncate font-semibold text-ink">{v.email ?? `Visitor ${v.visitorId.slice(0, 6)}`}</p>
                      <span className="flex-none text-xs text-ink-muted/80">{ago(v.lastSeenAt)}</span>
                    </div>
                    <p className="mt-0.5 text-sm text-ink-muted">
                      {flag(v.country)} {[v.city, v.region].filter(Boolean).join(", ") || v.country || "Unknown"} · <span className="capitalize">{v.device}</span>
                    </p>
                    <p className="mt-0.5 truncate text-xs text-ink-muted/80">
                      {v.sessionCount} visits · {v.pageviews} views · from {v.firstRefererDomain ?? v.firstUtmSource ?? "direct"}
                    </p>
                  </Link>
                </li>
              ))}
            </ul>
          </>
        )}
      </Card>

      {pages > 1 ? (
        <nav className="mt-4 flex items-center justify-between text-sm text-ink-muted" aria-label="Pages">
          <span>
            Page {page} of {pages} · {total.toLocaleString("en-US")} visitors
          </span>
          <div className="flex gap-2">
            {page > 1 ? (
              <Link href={href({ page: page - 1 })} className="inline-flex items-center gap-1 rounded-lg border border-ink/10 bg-cream-50 px-3 py-1.5 hover:bg-cream-100">
                <ChevronLeft className="size-4" /> Newer
              </Link>
            ) : null}
            {page < pages ? (
              <Link href={href({ page: page + 1 })} className="inline-flex items-center gap-1 rounded-lg border border-ink/10 bg-cream-50 px-3 py-1.5 hover:bg-cream-100">
                Older <ChevronRight className="size-4" />
              </Link>
            ) : null}
          </div>
        </nav>
      ) : null}
    </div>
  );
}

function Tag({ tone, children }: { tone: "amber" | "emerald" | "sky" | "zinc"; children: React.ReactNode }) {
  const t = { amber: "bg-terracotta/10 text-terracotta-dark", emerald: "bg-sage/30 text-ink", sky: "bg-teal-soft text-teal-dark", zinc: "bg-cream-200 text-ink-muted" }[tone];
  return <span className={cn("rounded-full px-2 py-0.5 text-[10px] font-semibold", t)}>{children}</span>;
}
