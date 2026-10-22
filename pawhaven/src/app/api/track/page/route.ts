import { NextResponse, type NextRequest } from "next/server";
import { z } from "zod";
import { recordPageView, VISITOR_COOKIE } from "@/lib/analytics/visitor";
import { db } from "@/lib/db";
import { isBotUserAgent } from "@/lib/analytics/ua";

/**
 * Page-view beacon from PageViewTracker. The visitor cookie is issued here,
 * not in middleware, so ordinary page requests never pay for an extra
 * function invocation.
 */

const text = (n: number) => z.string().max(n).optional().nullable();
const body = z.object({
  kind: z.enum(["page", "404"]).default("page"),
  page: z.string().min(1).max(300),
  referer: text(1000),
  utm: z
    .object({ source: text(120), medium: text(120), campaign: text(120), term: text(120), content: text(120) })
    .partial()
    .optional(),
});

const SKIP = /^\/(admin|admin-login|api|_next|account)(\/|$)/;

export async function POST(req: NextRequest) {
  let parsed;
  try {
    parsed = body.safeParse(await req.json());
  } catch {
    return NextResponse.json({ ok: false }, { status: 400 });
  }
  if (!parsed.success) return NextResponse.json({ ok: false }, { status: 400 });
  const { kind, page, referer, utm } = parsed.data;
  if (SKIP.test(page)) return NextResponse.json({ ok: true, skipped: true });

  let visitorId = req.cookies.get(VISITOR_COOKIE)?.value;
  const issue = !visitorId || !/^[0-9a-f-]{36}$/.test(visitorId);
  if (issue) visitorId = crypto.randomUUID();

  try {
    if (kind === "404") {
      // Counted per path; scanners hunting for WordPress don't get a row.
      if (!/\.(php|asp|aspx|env|git|sql|bak|zip)$|wp-|xmlrpc|cgi-bin/i.test(page)) {
        const isBot = isBotUserAgent(req.headers.get("user-agent"));
        await db.notFoundHit.upsert({
          where: { path: page },
          create: { path: page, lastReferer: referer ?? null, lastIsBot: isBot },
          update: { hits: { increment: 1 }, lastSeenAt: new Date(), lastReferer: referer ?? undefined, lastIsBot: isBot },
        });
      }
    } else {
      await recordPageView({
        visitorId: visitorId!,
        page,
        referer,
        utm: utm
          ? {
              source: utm.source ?? undefined,
              medium: utm.medium ?? undefined,
              campaign: utm.campaign ?? undefined,
              term: utm.term ?? undefined,
              content: utm.content ?? undefined,
            }
          : undefined,
      });
    }
  } catch (err) {
    // Analytics never fails the page; log and move on.
    console.warn("[track] not recorded", err instanceof Error ? err.message : err);
  }

  const res = NextResponse.json({ ok: true });
  if (issue) {
    res.cookies.set(VISITOR_COOKIE, visitorId!, {
      httpOnly: true,
      sameSite: "lax",
      secure: process.env.NODE_ENV === "production",
      path: "/",
      maxAge: 60 * 60 * 24 * 365,
    });
  }
  return res;
}
