import "server-only";
import { Prisma } from "@prisma/client";
import { db } from "@/lib/db";
import { classifyChannel, type Channel } from "@/lib/analytics/channel";

/**
 * Every dashboard number, computed in Postgres (GROUP BY / COUNT DISTINCT) —
 * never by pulling raw page views into JavaScript, which is what made the
 * WHAM dashboards expensive. Days are bucketed in US Eastern time, where the
 * kennel and most buyers are.
 *
 * Likely-bot visitors (headless fleets that slipped past the UA filter) are
 * excluded everywhere through the Visitor join.
 */

export const ANALYTICS_TZ = "America/New_York";

export type Period = "24h" | "7d" | "30d" | "90d";
export const PERIODS: { value: Period; label: string }[] = [
  { value: "24h", label: "24 hours" },
  { value: "7d", label: "7 days" },
  { value: "30d", label: "30 days" },
  { value: "90d", label: "90 days" },
];

const HOURS: Record<Period, number> = { "24h": 24, "7d": 168, "30d": 720, "90d": 2160 };

export function rangeFor(period: Period, now = new Date()) {
  const ms = HOURS[period] * 3_600_000;
  return {
    period,
    end: now,
    start: new Date(now.getTime() - ms),
    prevStart: new Date(now.getTime() - 2 * ms),
    bucket: period === "24h" ? ("hour" as const) : ("day" as const),
  };
}
export type Range = ReturnType<typeof rangeFor>;

export const parsePeriod = (v: string | undefined): Period =>
  v === "24h" || v === "30d" || v === "90d" ? v : "7d";

/**
 * Human page views only: no likely bots, nothing from the team's own country,
 * and nothing without a country (Vercel geolocates every real browser, so a
 * row with no country is a script; see isUntrackedCountry in visitor.ts).
 */
const HUMAN = Prisma.sql`
  FROM "PageView" pv
  LEFT JOIN "Visitor" v ON v."visitorId" = pv."visitorId"
  WHERE COALESCE(v."isLikelyBot", false) = false
    AND pv.country IS NOT NULL AND pv.country <> 'CM'`;

/** Visitor-table equivalent of HUMAN. */
const REAL_VISITOR = Prisma.sql`"isLikelyBot" = false AND "country" IS NOT NULL AND "country" <> 'CM'`;

const n = (v: unknown) => Number(v ?? 0);

async function trafficBetween(start: Date, end: Date) {
  const [row] = await db.$queryRaw<{ views: bigint; visitors: bigint }[]>`
    SELECT COUNT(*) AS views, COUNT(DISTINCT pv."visitorId") AS visitors
    ${HUMAN} AND pv."createdAt" >= ${start} AND pv."createdAt" < ${end}`;
  return { views: n(row?.views), visitors: n(row?.visitors) };
}

async function newVisitorsBetween(start: Date, end: Date) {
  return db.visitor.count({
    where: { isLikelyBot: false, firstSeenAt: { gte: start, lt: end }, country: { not: "CM" }, NOT: { country: null } },
  });
}

async function leadsBetween(start: Date, end: Date) {
  const [enquiries, reservations, contacts, subscribers] = await Promise.all([
    db.puppyEnquiry.count({ where: { createdAt: { gte: start, lt: end } } }),
    db.reservation.count({ where: { createdAt: { gte: start, lt: end } } }),
    db.contactMessage.count({ where: { createdAt: { gte: start, lt: end } } }),
    db.subscriber.count({ where: { createdAt: { gte: start, lt: end } } }),
  ]);
  return { enquiries, reservations, contacts, subscribers };
}

export type Kpi = { value: number; previous: number };

export async function getKpis(r: Range) {
  const [cur, prev, newCur, newPrev, leadsCur, leadsPrev] = await Promise.all([
    trafficBetween(r.start, r.end),
    trafficBetween(r.prevStart, r.start),
    newVisitorsBetween(r.start, r.end),
    newVisitorsBetween(r.prevStart, r.start),
    leadsBetween(r.start, r.end),
    leadsBetween(r.prevStart, r.start),
  ]);
  const rate = (e: number, v: number) => (v ? (e / v) * 100 : 0);
  return {
    views: { value: cur.views, previous: prev.views },
    visitors: { value: cur.visitors, previous: prev.visitors },
    newVisitors: { value: newCur, previous: newPrev },
    enquiries: { value: leadsCur.enquiries, previous: leadsPrev.enquiries },
    reservations: { value: leadsCur.reservations, previous: leadsPrev.reservations },
    contacts: { value: leadsCur.contacts, previous: leadsPrev.contacts },
    subscribers: { value: leadsCur.subscribers, previous: leadsPrev.subscribers },
    conversion: { value: rate(leadsCur.enquiries, cur.visitors), previous: rate(leadsPrev.enquiries, prev.visitors) },
  } satisfies Record<string, Kpi>;
}

/** Visitors on the site in the last five minutes. */
export async function getActiveNow() {
  const since = new Date(Date.now() - 5 * 60_000);
  const [row] = await db.$queryRaw<{ c: bigint }[]>`
    SELECT COUNT(DISTINCT pv."visitorId") AS c ${HUMAN} AND pv."createdAt" >= ${since}`;
  const pages = await db.$queryRaw<{ page: string; c: bigint }[]>`
    SELECT pv.page, COUNT(DISTINCT pv."visitorId") AS c ${HUMAN} AND pv."createdAt" >= ${since}
    GROUP BY pv.page ORDER BY c DESC LIMIT 5`;
  return { count: n(row?.c), pages: pages.map((p) => ({ page: p.page, visitors: n(p.c) })) };
}

/** Today / yesterday / all-time, in Eastern time. */
export async function getQuickStats() {
  const [row] = await db.$queryRaw<{ today: bigint; yesterday: bigint; total: bigint; visitors: bigint }[]>`
    SELECT
      COUNT(*) FILTER (WHERE (pv."createdAt" AT TIME ZONE 'UTC' AT TIME ZONE ${ANALYTICS_TZ})::date
                             = (now() AT TIME ZONE ${ANALYTICS_TZ})::date) AS today,
      COUNT(*) FILTER (WHERE (pv."createdAt" AT TIME ZONE 'UTC' AT TIME ZONE ${ANALYTICS_TZ})::date
                             = (now() AT TIME ZONE ${ANALYTICS_TZ})::date - 1) AS yesterday,
      COUNT(*) AS total,
      COUNT(DISTINCT pv."visitorId") AS visitors
    ${HUMAN}`;
  return { today: n(row?.today), yesterday: n(row?.yesterday), total: n(row?.total), visitors: n(row?.visitors) };
}

export type SeriesPoint = { t: string; views: number; visitors: number; enquiries: number };

export async function getSeries(r: Range): Promise<SeriesPoint[]> {
  const unit = r.bucket === "hour" ? Prisma.sql`'hour'` : Prisma.sql`'day'`;
  const [traffic, leads] = await Promise.all([
    db.$queryRaw<{ t: Date; views: bigint; visitors: bigint }[]>`
      SELECT date_trunc(${unit}, pv."createdAt" AT TIME ZONE 'UTC' AT TIME ZONE ${ANALYTICS_TZ}) AS t,
             COUNT(*) AS views, COUNT(DISTINCT pv."visitorId") AS visitors
      ${HUMAN} AND pv."createdAt" >= ${r.start}
      GROUP BY 1 ORDER BY 1`,
    db.$queryRaw<{ t: Date; c: bigint }[]>`
      SELECT date_trunc(${unit}, "createdAt" AT TIME ZONE 'UTC' AT TIME ZONE ${ANALYTICS_TZ}) AS t, COUNT(*) AS c
      FROM "PuppyEnquiry" WHERE "createdAt" >= ${r.start} GROUP BY 1`,
  ]);
  const key = (d: Date) => d.toISOString().slice(0, r.bucket === "hour" ? 13 : 10);
  const map = new Map<string, SeriesPoint>();
  // Pre-fill every bucket so quiet days draw as zero, not as a gap.
  const step = r.bucket === "hour" ? 3_600_000 : 86_400_000;
  const startLocal = new Date(new Date(r.start.toLocaleString("en-US", { timeZone: ANALYTICS_TZ })).getTime());
  const endLocal = new Date(new Date(r.end.toLocaleString("en-US", { timeZone: ANALYTICS_TZ })).getTime());
  for (let t = startLocal.getTime(); t <= endLocal.getTime(); t += step) {
    const d = new Date(t);
    const k = r.bucket === "hour"
      ? `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}T${String(d.getHours()).padStart(2, "0")}`
      : `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
    map.set(k, { t: k, views: 0, visitors: 0, enquiries: 0 });
  }
  for (const row of traffic) {
    const k = key(row.t);
    const p = map.get(k) ?? { t: k, views: 0, visitors: 0, enquiries: 0 };
    p.views = n(row.views);
    p.visitors = n(row.visitors);
    map.set(k, p);
  }
  for (const row of leads) {
    const k = key(row.t);
    const p = map.get(k) ?? { t: k, views: 0, visitors: 0, enquiries: 0 };
    p.enquiries = n(row.c);
    map.set(k, p);
  }
  return [...map.values()].sort((a, b) => a.t.localeCompare(b.t));
}

export type Row = { label: string; views: number; visitors: number };

const DIMENSIONS = {
  device: Prisma.sql`pv.device`,
  browser: Prisma.sql`pv.browser`,
  os: Prisma.sql`pv.os`,
  channel: Prisma.sql`pv.channel`,
  referrer: Prisma.sql`pv."refererDomain"`,
  page: Prisma.sql`pv.page`,
  country: Prisma.sql`pv.country`,
  city: Prisma.sql`CONCAT_WS(', ', pv.city, pv.region, pv.country)`,
  campaign: Prisma.sql`CONCAT_WS(' / ', pv."utmSource", pv."utmMedium", pv."utmCampaign")`,
} as const;
export type Dimension = keyof typeof DIMENSIONS;

export async function getBreakdown(r: Range, dim: Dimension, limit = 10): Promise<Row[]> {
  const col = DIMENSIONS[dim];
  const extra =
    dim === "referrer"
      ? Prisma.sql`AND pv."refererDomain" IS NOT NULL`
      : dim === "campaign"
        ? Prisma.sql`AND pv."utmSource" IS NOT NULL`
        : dim === "city"
          ? Prisma.sql`AND pv.city IS NOT NULL`
          : Prisma.empty;
  const rows = await db.$queryRaw<{ label: string | null; views: bigint; visitors: bigint }[]>`
    SELECT ${col} AS label, COUNT(*) AS views, COUNT(DISTINCT pv."visitorId") AS visitors
    ${HUMAN} AND pv."createdAt" >= ${r.start} ${extra}
    GROUP BY 1 ORDER BY views DESC LIMIT ${limit}`;
  return rows.map((x) => ({ label: x.label || "Unknown", views: n(x.views), visitors: n(x.visitors) }));
}

/** Where new visitors first land — the pages doing the SEO work. */
export async function getLandingPages(r: Range, limit = 10) {
  const rows = await db.$queryRaw<{ page: string; visitors: bigint; enquiries: bigint }[]>`
    SELECT "firstLandingPage" AS page, COUNT(*) AS visitors, COUNT("firstEnquiryAt") AS enquiries
    FROM "Visitor"
    WHERE ${REAL_VISITOR} AND "firstSeenAt" >= ${r.start} AND "firstLandingPage" IS NOT NULL
    GROUP BY 1 ORDER BY visitors DESC LIMIT ${limit}`;
  return rows.map((x) => ({ page: x.page, visitors: n(x.visitors), enquiries: n(x.enquiries) }));
}

/**
 * Which first-touch sources turn into enquiries and reservations — the
 * question SEO work has to answer. Grouped in SQL by referrer + UTM, then
 * folded into channels here (a handful of rows, not page views).
 */
export async function getConversionsBySource(r: Range) {
  const rows = await db.$queryRaw<
    { domain: string | null; source: string | null; medium: string | null; visitors: bigint; enquiries: bigint; reservations: bigint; subs: bigint }[]
  >`
    SELECT "firstRefererDomain" AS domain, "firstUtmSource" AS source, "firstUtmMedium" AS medium,
           COUNT(*) AS visitors, COUNT("firstEnquiryAt") AS enquiries,
           COUNT("firstReservationAt") AS reservations, COUNT("newsletterSubAt") AS subs
    FROM "Visitor"
    WHERE ${REAL_VISITOR} AND "firstSeenAt" >= ${r.start}
    GROUP BY 1, 2, 3`;
  const byChannel = new Map<Channel, { visitors: number; enquiries: number; reservations: number; subs: number }>();
  const bySource = new Map<string, { visitors: number; enquiries: number; reservations: number }>();
  for (const x of rows) {
    const ch = classifyChannel({ refererDomain: x.domain, utmSource: x.source, utmMedium: x.medium });
    const c = byChannel.get(ch) ?? { visitors: 0, enquiries: 0, reservations: 0, subs: 0 };
    c.visitors += n(x.visitors);
    c.enquiries += n(x.enquiries);
    c.reservations += n(x.reservations);
    c.subs += n(x.subs);
    byChannel.set(ch, c);
    const label = x.source ? `${x.source}${x.medium ? ` / ${x.medium}` : ""}` : (x.domain ?? "Direct");
    const s = bySource.get(label) ?? { visitors: 0, enquiries: 0, reservations: 0 };
    s.visitors += n(x.visitors);
    s.enquiries += n(x.enquiries);
    s.reservations += n(x.reservations);
    bySource.set(label, s);
  }
  return {
    channels: [...byChannel.entries()].map(([channel, v]) => ({ channel, ...v })).sort((a, b) => b.visitors - a.visitors),
    sources: [...bySource.entries()].map(([label, v]) => ({ label, ...v })).sort((a, b) => b.visitors - a.visitors).slice(0, 12),
  };
}

export async function getNotFound(limit = 15) {
  return db.notFoundHit.findMany({ orderBy: [{ lastSeenAt: "desc" }], take: limit });
}

/** Best day ever vs today — the motivating "records" panel. */
export async function getRecords() {
  const [best] = await db.$queryRaw<{ d: Date | null; views: bigint | null; visitors: bigint | null }[]>`
    SELECT d, views, visitors FROM (
      SELECT (pv."createdAt" AT TIME ZONE 'UTC' AT TIME ZONE ${ANALYTICS_TZ})::date AS d,
             COUNT(*) AS views, COUNT(DISTINCT pv."visitorId") AS visitors
      ${HUMAN} GROUP BY 1
    ) t ORDER BY visitors DESC, views DESC LIMIT 1`;
  const [bestLeads] = await db.$queryRaw<{ d: Date | null; c: bigint | null }[]>`
    SELECT ("createdAt" AT TIME ZONE 'UTC' AT TIME ZONE ${ANALYTICS_TZ})::date AS d, COUNT(*) AS c
    FROM "PuppyEnquiry" GROUP BY 1 ORDER BY c DESC LIMIT 1`;
  return {
    bestVisitorsDay: best?.d ? { date: best.d, visitors: n(best.visitors), views: n(best.views) } : null,
    bestEnquiriesDay: bestLeads?.d ? { date: bestLeads.d, enquiries: n(bestLeads.c) } : null,
  };
}
