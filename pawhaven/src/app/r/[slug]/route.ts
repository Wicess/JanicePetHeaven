import { NextResponse, type NextRequest } from "next/server";
import { db } from "@/lib/db";
import { isBotUserAgent, parseUserAgent } from "@/lib/analytics/ua";
import { refererDomain } from "@/lib/analytics/channel";
import { VISITOR_COOKIE, isUntrackedCountry } from "@/lib/analytics/visitor";

/**
 * /r/<slug> — a campaign link. Logs the click (humans only), then sends the
 * visitor to the destination with the campaign's UTM tags, where the page
 * tracker records them as first-touch attribution.
 */
export async function GET(req: NextRequest, { params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const home = new URL("/", req.url);
  const campaign = await db.campaign
    .findUnique({ where: { slug: slug.toLowerCase() } })
    .catch(() => null);
  if (!campaign || campaign.archived) return NextResponse.redirect(home, 302);

  const dest = new URL(campaign.destination.startsWith("/") ? campaign.destination : `/${campaign.destination}`, req.url);
  dest.searchParams.set("utm_source", campaign.utmSource);
  dest.searchParams.set("utm_medium", campaign.utmMedium);
  dest.searchParams.set("utm_campaign", campaign.utmCampaign);
  if (campaign.utmContent) dest.searchParams.set("utm_content", campaign.utmContent);

  const ua = req.headers.get("user-agent");
  if (!isBotUserAgent(ua) && !isUntrackedCountry(req.headers.get("x-vercel-ip-country"))) {
    const h = req.headers;
    const city = h.get("x-vercel-ip-city");
    await db.campaignClick
      .create({
        data: {
          campaignId: campaign.id,
          visitorId: req.cookies.get(VISITOR_COOKIE)?.value ?? null,
          country: h.get("x-vercel-ip-country"),
          region: h.get("x-vercel-ip-country-region"),
          city: city ? decodeURIComponent(city) : null,
          device: parseUserAgent(ua).device,
          refererDomain: refererDomain(h.get("referer")),
        },
      })
      .catch((err) => console.warn("[campaign] click not logged", err instanceof Error ? err.message : err));
  }
  return NextResponse.redirect(dest, 302);
}
