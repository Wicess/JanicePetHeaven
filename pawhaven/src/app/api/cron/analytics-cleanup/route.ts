import { NextResponse, type NextRequest } from "next/server";
import { db } from "@/lib/db";

/**
 * Weekly (vercel.json). Page views older than 13 months are deleted so the
 * table — and every query over it — stays small; a year-over-year comparison
 * still has its baseline. Visitor rows (first source, location, milestones)
 * are kept: they are one row per person, not per view. 404 paths not seen
 * for 90 days are dropped too.
 */
export async function GET(req: NextRequest) {
  const secret = process.env.CRON_SECRET;
  if (secret && req.headers.get("authorization") !== `Bearer ${secret}`) {
    return NextResponse.json({ ok: false }, { status: 401 });
  }
  const viewsBefore = new Date(Date.now() - 395 * 86_400_000);
  const notFoundBefore = new Date(Date.now() - 90 * 86_400_000);
  const [views, notFound] = await Promise.all([
    db.pageView.deleteMany({ where: { createdAt: { lt: viewsBefore } } }),
    db.notFoundHit.deleteMany({ where: { lastSeenAt: { lt: notFoundBefore } } }),
  ]);
  return NextResponse.json({ ok: true, deletedPageViews: views.count, deletedNotFound: notFound.count });
}
