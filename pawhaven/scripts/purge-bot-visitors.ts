import { writeFileSync } from "node:fs";
import { db } from "@/lib/db";
const APPLY = process.argv.includes("--apply");
const OUT = process.argv[2];
// Bots and the team's own traffic. Never touches anyone who left an email,
// enquired, reserved, ordered, subscribed or chatted.
const WHERE = `
  "email" IS NULL AND "firstEnquiryAt" IS NULL AND "firstReservationAt" IS NULL
  AND "newsletterSubAt" IS NULL AND "contactedAt" IS NULL AND "firstOrderAt" IS NULL
  AND (
    "country" IS NULL OR "country" = 'CM' OR "isLikelyBot" = true
    OR ("device" = 'desktop' AND "pageviews" <= 1 AND "sessionCount" <= 1
        AND "firstReferer" IS NULL AND "firstUtmSource" IS NULL)
  )`;
(async () => {
  const visitors: any[] = await db.$queryRawUnsafe(`SELECT * FROM "Visitor" WHERE ${WHERE}`);
  const ids = visitors.map((v) => v.visitorId);
  const views: any[] = await db.$queryRawUnsafe(
    `SELECT * FROM "PageView" WHERE "visitorId" = ANY($1) OR "country" IS NULL OR "country" = 'CM'`, ids);
  const by = (k: string) => visitors.reduce((m: any, v) => ((m[v[k] ?? "none"] = (m[v[k] ?? "none"] ?? 0) + 1), m), {});
  console.log("visitors to remove", visitors.length, "of", await db.visitor.count(), "by country", by("country"));
  console.log("page views to remove", views.length, "of", await db.pageView.count());
  writeFileSync(OUT, JSON.stringify({ visitors, views }, null, 1));
  if (!APPLY) return console.log("dry run, nothing deleted; backup written to", OUT);
  const pv = await db.pageView.deleteMany({ where: { OR: [{ visitorId: { in: ids } }, { country: null }, { country: "CM" }] } });
  const vs = await db.visitor.deleteMany({ where: { visitorId: { in: ids } } });
  console.log("deleted", vs.count, "visitors and", pv.count, "page views; left", await db.visitor.count(), "visitors,", await db.pageView.count(), "page views");
})().finally(() => db.$disconnect());
