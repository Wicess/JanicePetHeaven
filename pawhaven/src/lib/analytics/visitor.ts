import "server-only";
import { cookies, headers } from "next/headers";
import { db } from "@/lib/db";
import { classifyChannel, refererDomain } from "@/lib/analytics/channel";
import { isBotUserAgent, parseUserAgent } from "@/lib/analytics/ua";
import { rememberKnownEmail } from "@/lib/chat/known-email";

/**
 * Visitor identity and page-view recording.
 *
 * Cost shape (Neon bills while the DB is awake): one page view is three
 * short statements (insert, visitor lookup, visitor update) and the browser
 * sends a path at most once per 30 minutes (see PageViewTracker). Bots are
 * dropped before any of them.
 * Location is read from Vercel's edge headers, which are free.
 */

export const VISITOR_COOKIE = "pbh_vid";

/**
 * Countries whose traffic is the team's own (the owner works from Cameroon),
 * never a buyer. Not recorded at all, so every count is real customers.
 */
export const INTERNAL_COUNTRIES = new Set(["CM"]);
export const isInternalCountry = (cc: string | null | undefined) => !!cc && INTERNAL_COUNTRIES.has(cc.toUpperCase());
/**
 * True when a visit should not be recorded because of where it came from:
 * the team's own country, or, on Vercel, no country at all. Vercel geolocates
 * every real browser request, so a request with no country header is a script
 * or crawler (15 such "iPhone Safari" one-page visits arrived on 3 Nov 2026).
 * Off Vercel (local dev) there is never a header, so the rule stays off there.
 */
export const isUntrackedCountry = (cc: string | null | undefined) =>
  isInternalCountry(cc) || (!cc && process.env.VERCEL === "1");
const SESSION_GAP_MS = 30 * 60_000;
/** After this many real page views a visitor is human, whatever the UA said. */
const HUMAN_PAGEVIEW_THRESHOLD = 4;

type Utm = { source?: string; medium?: string; campaign?: string; term?: string; content?: string };

const clip = (v: string | null | undefined, n: number) => (v ? v.slice(0, n) : null);

function geo(h: Headers) {
  const dec = (v: string | null) => {
    if (!v) return null;
    try {
      return decodeURIComponent(v);
    } catch {
      return v;
    }
  };
  return {
    country: h.get("x-vercel-ip-country"),
    region: h.get("x-vercel-ip-country-region"),
    city: dec(h.get("x-vercel-ip-city")),
    latitude: h.get("x-vercel-ip-latitude"),
    longitude: h.get("x-vercel-ip-longitude"),
  };
}

/** Our own host, so internal navigation never counts as a referral. */
function isOwnDomain(domain: string | null, host: string | null) {
  if (!domain) return false;
  const own = [host?.replace(/^www\./, ""), "janicepetheaven.com", "localhost"].filter(Boolean);
  return own.some((o) => domain === o || domain.endsWith(`.${o}`));
}

export async function recordPageView(input: {
  visitorId: string;
  page: string;
  referer?: string | null;
  utm?: Utm;
}): Promise<{ recorded: boolean }> {
  const h = await headers();
  const ua = h.get("user-agent");
  if (isBotUserAgent(ua)) return { recorded: false };
  if (isUntrackedCountry(h.get("x-vercel-ip-country"))) return { recorded: false };

  const { device, browser, os } = parseUserAgent(ua);
  const g = geo(h);
  const host = h.get("host");
  const rawDomain = refererDomain(input.referer);
  const external = rawDomain && !isOwnDomain(rawDomain, host) ? rawDomain : null;
  const utm = input.utm ?? {};
  const channel = classifyChannel({ refererDomain: external, utmSource: utm.source, utmMedium: utm.medium });
  const page = input.page.slice(0, 300);
  const now = new Date();

  await db.pageView.create({
    data: {
      page,
      visitorId: input.visitorId,
      referer: external ? clip(input.referer, 500) : null,
      refererDomain: external,
      channel,
      utmSource: clip(utm.source, 120),
      utmMedium: clip(utm.medium, 120),
      utmCampaign: clip(utm.campaign, 120),
      device,
      browser,
      os,
      country: g.country,
      region: g.region,
      city: g.city,
    },
  });

  // One round trip. A new session (30 min gap) bumps the count and refreshes
  // last-touch attribution; first-touch is set on insert and never again.
  const existing = await db.visitor.findUnique({
    where: { visitorId: input.visitorId },
    select: { lastSeenAt: true, pageviews: true },
  });
  if (!existing) {
    await db.visitor.create({
      data: {
        visitorId: input.visitorId,
        ...g,
        device,
        browser,
        os,
        firstReferer: external ? clip(input.referer, 500) : null,
        firstRefererDomain: external,
        firstUtmSource: clip(utm.source, 120),
        firstUtmMedium: clip(utm.medium, 120),
        firstUtmCampaign: clip(utm.campaign, 120),
        firstUtmTerm: clip(utm.term, 120),
        firstUtmContent: clip(utm.content, 120),
        firstLandingPage: page,
        lastRefererDomain: external,
        lastUtmSource: clip(utm.source, 120),
        lastUtmMedium: clip(utm.medium, 120),
        lastUtmCampaign: clip(utm.campaign, 120),
        pageviews: 1,
        lastPage: page,
        // A desktop with no referrer and no campaign tag is what scripted
        // visits look like: cloud machines (often Singapore, no region) that
        // land straight on a deep page, view one and leave. Hidden from the
        // dashboards until it behaves like a person (more page views); Linux,
        // the classic headless fleet, has to show more before it is believed.
        isLikelyBot: device === "desktop" && !external && !utm.source,
      },
    }).catch(async () => {
      // Two tabs racing the first view: fall through to an update.
      await db.visitor.update({ where: { visitorId: input.visitorId }, data: { pageviews: { increment: 1 }, lastSeenAt: now, lastPage: page } });
    });
  } else {
    const newSession = now.getTime() - existing.lastSeenAt.getTime() >= SESSION_GAP_MS;
    await db.visitor.update({
      where: { visitorId: input.visitorId },
      data: {
        pageviews: { increment: 1 },
        lastSeenAt: now,
        lastPage: page,
        ...g,
        ...(existing.pageviews + 1 >= (os === "Linux" ? HUMAN_PAGEVIEW_THRESHOLD : 2) ? { isLikelyBot: false } : {}),
        ...(newSession
          ? {
              sessionCount: { increment: 1 },
              ...(external || utm.source
                ? {
                    lastRefererDomain: external,
                    lastUtmSource: clip(utm.source, 120),
                    lastUtmMedium: clip(utm.medium, 120),
                    lastUtmCampaign: clip(utm.campaign, 120),
                  }
                : {}),
            }
          : {}),
      },
    });
  }
  return { recorded: true };
}

export type Milestone = "enquiry" | "reservation" | "newsletter" | "contact" | "order";

/**
 * Stamps a conversion on the current browser's Visitor row, so the
 * dashboards can say which sources produce enquiries and not just traffic.
 * Never throws: analytics must not break the action that called it.
 */
export async function stampMilestone(kind: Milestone, email?: string | null) {
  // The live chat then skips its email step for this browser (never throws).
  await rememberKnownEmail(email);
  try {
    const visitorId = (await cookies()).get(VISITOR_COOKIE)?.value;
    if (!visitorId) return;
    const row = await db.visitor.findUnique({
      where: { visitorId },
      select: { firstEnquiryAt: true, firstReservationAt: true, newsletterSubAt: true, contactedAt: true, firstOrderAt: true },
    });
    if (!row) return;
    const now = new Date();
    const first = {
      enquiry: row.firstEnquiryAt ? {} : { firstEnquiryAt: now },
      reservation: row.firstReservationAt ? {} : { firstReservationAt: now },
      newsletter: row.newsletterSubAt ? {} : { newsletterSubAt: now },
      contact: row.contactedAt ? {} : { contactedAt: now },
      order: row.firstOrderAt ? {} : { firstOrderAt: now },
    }[kind];
    await db.visitor.update({
      where: { visitorId },
      data: {
        ...first,
        ...(kind === "enquiry" ? { enquiryCount: { increment: 1 } } : {}),
        ...(email ? { email: email.toLowerCase().slice(0, 200) } : {}),
        // A person who fills a form is not a bot.
        isLikelyBot: false,
      },
    });
  } catch (err) {
    console.warn("[analytics] milestone not recorded", kind, err instanceof Error ? err.message : err);
  }
}

/** For conversions recorded by an admin (a reservation): match by email. */
export async function stampMilestoneByEmail(kind: "reservation" | "order", email: string | null | undefined) {
  if (!email) return;
  try {
    const field = kind === "reservation" ? "firstReservationAt" : "firstOrderAt";
    await db.visitor.updateMany({
      where: { email: email.toLowerCase(), [field]: null },
      data: { [field]: new Date() },
    });
  } catch (err) {
    console.warn("[analytics] milestone not recorded", kind, err instanceof Error ? err.message : err);
  }
}
