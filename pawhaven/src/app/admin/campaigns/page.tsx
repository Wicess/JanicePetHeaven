import type { Metadata } from "next";
import { Archive, ArchiveRestore, Link2, MapPin, MousePointerClick, Plus, Sparkles, Users } from "lucide-react";
import { db } from "@/lib/db";
import { requireAdmin, can } from "@/lib/admin";
import { SITE } from "@/lib/seo";
import { Card, PageHeader } from "@/components/admin/analytics/ui";
import { Button } from "@/components/ui/button";
import { CampaignForm, CopyLink } from "./campaign-form";
import { setCampaignArchived } from "./actions";

export const metadata: Metadata = { title: "Campaign links" };
export const dynamic = "force-dynamic";

export default async function CampaignsPage({ searchParams }: { searchParams: Promise<{ archived?: string }> }) {
  const admin = await requireAdmin();
  const showArchived = (await searchParams).archived === "1";
  const campaigns = await db.campaign.findMany({ where: { archived: showArchived }, orderBy: { createdAt: "desc" }, take: 100 });
  const ids = campaigns.map((c) => c.id);

  // Three grouped queries for the whole list — never one per campaign.
  const [clicks, geo, outcomes] = await Promise.all([
    db.campaignClick.groupBy({ by: ["campaignId"], where: { campaignId: { in: ids } }, _count: { _all: true } }),
    db.campaignClick.groupBy({ by: ["campaignId", "country"], where: { campaignId: { in: ids } }, _count: { _all: true } }),
    db.visitor.groupBy({
      by: ["firstUtmCampaign"],
      where: { firstUtmCampaign: { in: campaigns.map((c) => c.utmCampaign) }, isLikelyBot: false },
      _count: { _all: true, firstEnquiryAt: true, firstReservationAt: true },
    }),
  ]);
  const base = SITE.url.replace(/\/$/, "");
  const canWrite = can(admin.role, "content:write");

  return (
    <div className="mx-auto max-w-[1200px] px-4 py-8 sm:px-6 lg:px-8 lg:py-10">
      <PageHeader
        eyebrow="Admin · Campaigns"
        title="Campaign links"
        description="Short links for posts, ads, emails and flyers. Every click is counted, and the visitors it brings are followed through to enquiries and reservations."
        actions={
          <a
            href={showArchived ? "/admin/campaigns" : "/admin/campaigns?archived=1"}
            className="text-sm font-semibold text-teal hover:underline"
          >
            {showArchived ? "Active links" : "Archived links"}
          </a>
        }
      />

      {canWrite && !showArchived ? (
        <Card className="mt-6" title="New link" icon={<Plus className="size-4" />}>
          <CampaignForm siteUrl={base} />
        </Card>
      ) : null}

      <div className="mt-6 grid gap-4">
        {campaigns.length === 0 ? (
          <p className="rounded-2xl border border-dashed border-ink/15 p-6 text-center text-sm text-ink-muted">
            {showArchived ? "No archived links." : "No campaign links yet. Create one above and share it instead of the plain address."}
          </p>
        ) : (
          campaigns.map((c) => {
            const url = `${base}/r/${c.slug}`;
            const n = clicks.find((x) => x.campaignId === c.id)?._count._all ?? 0;
            const o = outcomes.find((x) => x.firstUtmCampaign === c.utmCampaign)?._count;
            const countries = geo
              .filter((g) => g.campaignId === c.id)
              .sort((a, b) => b._count._all - a._count._all)
              .slice(0, 3)
              .map((g) => `${g.country ?? "?"} ${g._count._all}`);
            return (
              <Card key={c.id} bodyClassName="p-4 sm:p-6">
                <div className="flex flex-col gap-4 md:flex-row md:items-start md:justify-between">
                  <div className="min-w-0">
                    <p className="font-display text-xl tracking-tight text-ink">{c.name}</p>
                    <p className="mt-1 flex min-w-0 items-center gap-1.5 text-sm text-teal">
                      <Link2 className="size-4 flex-none" />
                      <span className="truncate">{url.replace(/^https?:\/\//, "")}</span>
                    </p>
                    <p className="mt-1 truncate text-xs text-ink-muted">
                      Opens {c.destination} · {c.utmSource} / {c.utmMedium}
                      {c.utmContent ? ` / ${c.utmContent}` : ""}
                    </p>
                  </div>
                  <div className="flex flex-none flex-wrap gap-2">
                    <CopyLink url={url} />
                    {canWrite ? (
                      <form action={setCampaignArchived.bind(null, c.id, !c.archived)}>
                        <Button type="submit" variant="ghost" size="sm">
                          {c.archived ? <ArchiveRestore className="h-4 w-4" /> : <Archive className="h-4 w-4" />}
                          {c.archived ? "Restore" : "Archive"}
                        </Button>
                      </form>
                    ) : null}
                  </div>
                </div>
                <dl className="mt-4 grid grid-cols-2 gap-2 sm:grid-cols-4">
                  {[
                    [<MousePointerClick key="i" className="size-4" />, "Clicks", n],
                    [<Users key="i" className="size-4" />, "Visitors", o?._all ?? 0],
                    [<Sparkles key="i" className="size-4" />, "Enquiries", o?.firstEnquiryAt ?? 0],
                    [<MapPin key="i" className="size-4" />, "Reserved", o?.firstReservationAt ?? 0],
                  ].map(([icon, l, v]) => (
                    <div key={String(l)} className="rounded-xl bg-cream-100 p-3 ring-1 ring-ink/[0.06]">
                      <dt className="flex items-center gap-1.5 text-xs text-ink-muted">
                        {icon}
                        {l}
                      </dt>
                      <dd className="mt-1 font-display text-2xl tabular-nums text-ink">{Number(v).toLocaleString("en-US")}</dd>
                    </div>
                  ))}
                </dl>
                {countries.length ? <p className="mt-3 text-xs text-ink-muted">Top click locations: {countries.join(" · ")}</p> : null}
              </Card>
            );
          })
        )}
      </div>
    </div>
  );
}
