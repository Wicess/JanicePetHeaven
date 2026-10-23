import type { Metadata } from "next";
import {
  Activity,
  AlertTriangle,
  BarChart3,
  CalendarCheck,
  Globe2,
  Link2,
  MapPin,
  Megaphone,
  MonitorSmartphone,
  MousePointerClick,
  Search,
  Sparkles,
  Trophy,
  UserPlus,
  Users,
} from "lucide-react";
import { requireAdmin } from "@/lib/admin";
import { SITE } from "@/lib/seo";
import { CHANNEL_LABEL, type Channel } from "@/lib/analytics/channel";
import {
  PERIODS,
  getActiveNow,
  getBreakdown,
  getConversionsBySource,
  getKpis,
  getLandingPages,
  getNotFound,
  getQuickStats,
  getRecords,
  getSeries,
  parsePeriod,
  rangeFor,
} from "@/lib/analytics/queries";
import { AutoRefresh } from "@/components/admin/auto-refresh";
import { BarList, Card, Collapsible, KpiCard, PageHeader, PeriodControl, Table } from "@/components/admin/analytics/ui";
import { DonutChart, TrafficChart } from "@/components/admin/analytics/charts";

export const metadata: Metadata = { title: "Analytics" };
export const dynamic = "force-dynamic";

const fmtDate = (d: Date) => d.toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric", timeZone: "UTC" });

export default async function AnalyticsPage({ searchParams }: { searchParams: Promise<{ period?: string }> }) {
  await requireAdmin();
  const period = parsePeriod((await searchParams).period);
  const r = rangeFor(period);

  const [kpis, live, quick, series, conversions, pages, landing, referrers, campaigns, devices, browsers, os, countries, cities, channelViews, notFound, records] =
    await Promise.all([
      getKpis(r),
      getActiveNow(),
      getQuickStats(),
      getSeries(r),
      getConversionsBySource(r),
      getBreakdown(r, "page", 15),
      getLandingPages(r, 10),
      getBreakdown(r, "referrer", 10),
      getBreakdown(r, "campaign", 10),
      getBreakdown(r, "device", 5),
      getBreakdown(r, "browser", 8),
      getBreakdown(r, "os", 8),
      getBreakdown(r, "country", 10),
      getBreakdown(r, "city", 15),
      getBreakdown(r, "channel", 8),
      getNotFound(15),
      getRecords(),
    ]);

  const periodLabel = PERIODS.find((p) => p.value === period)?.label ?? period;
  const noData = quick.total === 0;

  return (
    <div className="mx-auto max-w-[1400px] px-4 py-8 sm:px-6 lg:px-8 lg:py-10">
      <AutoRefresh intervalSeconds={45} idleAfterSeconds={60} />
      <PageHeader
        eyebrow="Admin · Analytics"
        title="Analytics"
        description={`Real visitors to ${SITE.url.replace(/^https?:\/\//, "")}, bots filtered out. Compared with the previous ${periodLabel}.`}
        actions={<PeriodControl value={period} options={PERIODS} base="/admin/analytics" />}
      />

      {/* Live banner */}
      <section className="relative mt-6 overflow-hidden rounded-2xl bg-ink p-5 text-white sm:p-6">
        <div aria-hidden className="pointer-events-none absolute -right-16 -top-20 size-64 rounded-full bg-teal/40 blur-3xl" />
        <div className="relative grid gap-5 sm:grid-cols-[auto_1fr] sm:items-center">
          <div className="flex items-center gap-4">
            <span className="relative flex size-3">
              <span className="absolute inline-flex size-full animate-ping rounded-full bg-sage opacity-60 motion-reduce:animate-none" />
              <span className="relative inline-flex size-3 rounded-full bg-sage" />
            </span>
            <div>
              <p className="text-4xl font-bold tabular-nums">{live.count}</p>
              <p className="text-xs uppercase tracking-[0.2em] text-ink-muted/80">on the site now</p>
            </div>
          </div>
          <div className="sm:justify-self-end sm:text-right">
            <p className="mb-1 text-[10px] uppercase tracking-[0.18em] text-cream-50/50">Page views</p>
          <div className="grid grid-cols-3 gap-3">
            {[
              ["Today", quick.today],
              ["Yesterday", quick.yesterday],
              ["All time", quick.total],
            ].map(([l, v]) => (
              <div key={l}>
                <p className="text-xl font-bold tabular-nums sm:text-2xl">{Number(v).toLocaleString("en-US")}</p>
                <p className="text-[11px] text-cream-50/60">{l}</p>
              </div>
            ))}
          </div>
          </div>
        </div>
        {live.pages.length ? (
          <ul className="relative mt-4 flex flex-wrap gap-2 border-t border-white/10 pt-4 text-xs text-cream-50/75">
            {live.pages.map((p) => (
              <li key={p.page} className="rounded-full bg-cream-50/10 px-2.5 py-1">
                {p.page} <span className="text-ink-muted/80">· {p.visitors}</span>
              </li>
            ))}
          </ul>
        ) : null}
      </section>

      {noData ? (
        <p className="mt-6 rounded-2xl border border-teal/20 bg-teal-soft p-4 text-sm text-teal-dark">
          Tracking is on. Numbers appear here as soon as the first visitors arrive after this version is deployed.
        </p>
      ) : null}

      {/* KPIs */}
      <div className="mt-6 grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-3 xl:grid-cols-6">
        <KpiCard label="Visitors" value={kpis.visitors.value} previous={kpis.visitors.previous} icon={<Users className="size-4" />} tone="indigo" href="/admin/visitors" />
        <KpiCard label="Page views" value={kpis.views.value} previous={kpis.views.previous} icon={<MousePointerClick className="size-4" />} tone="violet" />
        <KpiCard label="New visitors" value={kpis.newVisitors.value} previous={kpis.newVisitors.previous} icon={<UserPlus className="size-4" />} tone="sky" />
        <KpiCard label="Enquiries" value={kpis.enquiries.value} previous={kpis.enquiries.previous} icon={<Sparkles className="size-4" />} tone="amber" href="/admin/enquiries" sub={`${kpis.contacts.value} contact messages`} />
        <KpiCard label="Reservations" value={kpis.reservations.value} previous={kpis.reservations.previous} icon={<CalendarCheck className="size-4" />} tone="emerald" href="/admin/reservations" />
        <KpiCard label="Enquiry rate" value={kpis.conversion.value} previous={kpis.conversion.previous} format="percent" icon={<Activity className="size-4" />} tone="rose" sub="Enquiries ÷ visitors" />
      </div>

      <div className="mt-6 grid gap-6">
        <Card title="Traffic over time" icon={<BarChart3 className="size-4" />}>
          <TrafficChart data={series} bucket={r.bucket} />
        </Card>

        <div className="grid gap-6 lg:grid-cols-2">
          <Card title="Which channels bring enquiries" icon={<Search className="size-4" />}>
            {conversions.channels.length ? (
              <Table head={["Channel", "Visitors", "Enquiries", "Reserved", "Rate"]}>
                {conversions.channels.map((c) => (
                  <tr key={c.channel} className="hover:bg-cream-100/70">
                    <td className="px-5 py-2.5 font-medium text-ink sm:px-6">{CHANNEL_LABEL[c.channel as Channel]}</td>
                    <td className="px-5 py-2.5 text-right tabular-nums sm:px-6">{c.visitors}</td>
                    <td className="px-5 py-2.5 text-right tabular-nums sm:px-6">{c.enquiries}</td>
                    <td className="px-5 py-2.5 text-right tabular-nums sm:px-6">{c.reservations}</td>
                    <td className="px-5 py-2.5 text-right tabular-nums text-ink-muted sm:px-6">
                      {c.visitors ? ((c.enquiries / c.visitors) * 100).toFixed(1) : "0.0"}%
                    </td>
                  </tr>
                ))}
              </Table>
            ) : (
              <p className="text-sm text-ink-muted/80">No new visitors in this period yet.</p>
            )}
            <p className="mt-3 text-xs text-ink-muted/80">By each visitor&apos;s first visit. Organic search is your SEO.</p>
          </Card>

          <Card title="Page views by channel" icon={<Globe2 className="size-4" />}>
            <BarList rows={channelViews.map((c) => ({ label: CHANNEL_LABEL[c.label as Channel] ?? c.label, value: c.views, secondary: `${c.visitors} visitors` }))} />
          </Card>
        </div>

        <div className="grid gap-6 lg:grid-cols-2">
          <Card title="Top pages" icon={<BarChart3 className="size-4" />}>
            <BarList rows={pages.map((p) => ({ label: p.label, value: p.views, secondary: `${p.visitors} visitors`, href: `${SITE.url}${p.label}` }))} />
          </Card>
          <Card title="Landing pages (first visit)" icon={<MapPin className="size-4" />}>
            <BarList
              valueLabel="visitors"
              rows={landing.map((p) => ({ label: p.page, value: p.visitors, secondary: p.enquiries ? `${p.enquiries} enquired` : undefined, href: `${SITE.url}${p.page}` }))}
            />
          </Card>
        </div>

        <div className="grid gap-6 lg:grid-cols-2">
          <Card title="Referrers" icon={<Link2 className="size-4" />}>
            <BarList rows={referrers.map((x) => ({ label: x.label, value: x.views, secondary: `${x.visitors} visitors` }))} empty="No external referrers yet." />
          </Card>
          <Card title="Campaigns (UTM)" icon={<Megaphone className="size-4" />}>
            <BarList
              rows={campaigns.map((x) => ({ label: x.label, value: x.views, secondary: `${x.visitors} visitors` }))}
              empty="Add ?utm_source=…&utm_medium=…&utm_campaign=… to links you share and they show here."
            />
          </Card>
        </div>

        <Card title="Conversions by first source" icon={<Trophy className="size-4" />}>
          {conversions.sources.length ? (
            <Table head={["Source", "Visitors", "Enquiries", "Reserved"]}>
              {conversions.sources.map((s) => (
                <tr key={s.label} className="hover:bg-cream-100/70">
                  <td className="max-w-[260px] truncate px-5 py-2.5 font-medium text-ink sm:px-6">{s.label}</td>
                  <td className="px-5 py-2.5 text-right tabular-nums sm:px-6">{s.visitors}</td>
                  <td className="px-5 py-2.5 text-right tabular-nums sm:px-6">{s.enquiries}</td>
                  <td className="px-5 py-2.5 text-right tabular-nums sm:px-6">{s.reservations}</td>
                </tr>
              ))}
            </Table>
          ) : (
            <p className="text-sm text-ink-muted/80">No new visitors in this period yet.</p>
          )}
        </Card>

        <div className="grid gap-6 lg:grid-cols-3">
          <Card title="Devices" icon={<MonitorSmartphone className="size-4" />}>
            <DonutChart data={devices.map((d) => ({ label: d.label, value: d.views }))} />
          </Card>
          <Card title="Browsers">
            <BarList rows={browsers.map((b) => ({ label: b.label, value: b.views }))} />
          </Card>
          <Card title="Operating systems">
            <BarList rows={os.map((b) => ({ label: b.label, value: b.views }))} />
          </Card>
        </div>

        <div className="grid gap-6 lg:grid-cols-2">
          <Card title="Countries" icon={<Globe2 className="size-4" />}>
            <BarList rows={countries.map((c) => ({ label: c.label, value: c.views, secondary: `${c.visitors} visitors` }))} />
          </Card>
          <Card title="Cities" icon={<MapPin className="size-4" />}>
            <BarList rows={cities.map((c) => ({ label: c.label, value: c.views, secondary: `${c.visitors} visitors` }))} />
          </Card>
        </div>

        <Collapsible title="Broken links (404)" icon={<AlertTriangle className="size-4" />} count={notFound.length} defaultOpen={notFound.length > 0}>
          {notFound.length ? (
            <Table head={["Path", "Hits", "Last seen"]}>
              {notFound.map((x) => (
                <tr key={x.path} className="hover:bg-cream-100/70">
                  <td className="max-w-[360px] px-5 py-2.5 sm:px-6">
                    <p className="truncate font-medium text-ink">{x.path}</p>
                    {x.lastReferer ? <p className="truncate text-xs text-ink-muted/80">from {x.lastReferer}</p> : null}
                  </td>
                  <td className="px-5 py-2.5 text-right tabular-nums sm:px-6">{x.hits}</td>
                  <td className="px-5 py-2.5 text-right text-xs text-ink-muted sm:px-6">{x.lastSeenAt.toLocaleDateString("en-US", { month: "short", day: "numeric" })}</td>
                </tr>
              ))}
            </Table>
          ) : (
            <p className="text-sm text-ink-muted/80">No broken links recorded. Any page that answers 404 shows here so it can be redirected or fixed.</p>
          )}
        </Collapsible>

        <Card title="Records" icon={<Trophy className="size-4" />}>
          <div className="grid gap-4 sm:grid-cols-2">
            <div className="rounded-xl bg-teal-soft p-4 ring-1 ring-teal/15">
              <p className="text-xs font-semibold text-teal">Best day for visitors</p>
              {records.bestVisitorsDay ? (
                <p className="mt-1 text-ink">
                  <span className="text-2xl font-bold tabular-nums">{records.bestVisitorsDay.visitors}</span> visitors ·{" "}
                  {fmtDate(records.bestVisitorsDay.date)}
                </p>
              ) : (
                <p className="mt-1 text-sm text-ink-muted">Not set yet.</p>
              )}
            </div>
            <div className="rounded-xl bg-terracotta/10 p-4 ring-1 ring-terracotta/15">
              <p className="text-xs font-semibold text-terracotta-dark">Best day for enquiries</p>
              {records.bestEnquiriesDay ? (
                <p className="mt-1 text-ink">
                  <span className="text-2xl font-bold tabular-nums">{records.bestEnquiriesDay.enquiries}</span> enquiries ·{" "}
                  {fmtDate(records.bestEnquiriesDay.date)}
                </p>
              ) : (
                <p className="mt-1 text-sm text-ink-muted">Not set yet.</p>
              )}
            </div>
          </div>
        </Card>
      </div>
    </div>
  );
}
