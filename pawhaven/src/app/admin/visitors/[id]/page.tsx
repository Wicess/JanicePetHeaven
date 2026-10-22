import Link from "next/link";
import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { ArrowLeft, Eye, Mail, MessageSquare, Sparkles, Wallet } from "lucide-react";
import { db } from "@/lib/db";
import { requireAdmin } from "@/lib/admin";
import { classifyChannel, CHANNEL_LABEL } from "@/lib/analytics/channel";
import { Card, PageHeader } from "@/components/admin/analytics/ui";

export const metadata: Metadata = { title: "Visitor" };
export const dynamic = "force-dynamic";

const when = (d: Date) =>
  d.toLocaleString("en-US", { month: "short", day: "numeric", hour: "numeric", minute: "2-digit", timeZone: "America/New_York" });

type Event = { at: Date; kind: "view" | "enquiry" | "reservation" | "contact" | "newsletter"; title: string; detail?: string; href?: string };

export default async function VisitorPage({ params }: { params: Promise<{ id: string }> }) {
  await requireAdmin();
  const { id } = await params;
  const v = await db.visitor.findUnique({ where: { id } });
  if (!v) notFound();

  const [views, enquiries, reservations, contacts] = await Promise.all([
    db.pageView.findMany({ where: { visitorId: v.visitorId }, orderBy: { createdAt: "desc" }, take: 200 }),
    v.email ? db.puppyEnquiry.findMany({ where: { email: { equals: v.email, mode: "insensitive" } }, include: { pet: { select: { name: true } } }, take: 20 }) : [],
    v.email ? db.reservation.findMany({ where: { buyerEmail: { equals: v.email, mode: "insensitive" } }, take: 20 }) : [],
    v.email ? db.contactMessage.findMany({ where: { email: { equals: v.email, mode: "insensitive" } }, take: 20 }) : [],
  ]);

  const events: Event[] = [
    ...views.map((p) => ({ at: p.createdAt, kind: "view" as const, title: p.page, detail: p.refererDomain ? `from ${p.refererDomain}` : p.utmSource ? `utm ${p.utmSource}` : undefined })),
    ...enquiries.map((e) => ({ at: e.createdAt, kind: "enquiry" as const, title: `Enquired about ${e.pet.name}`, href: "/admin/enquiries" })),
    ...reservations.map((r) => ({ at: r.createdAt, kind: "reservation" as const, title: `Reservation ${r.reference}`, href: `/admin/reservations/${r.id}` })),
    ...contacts.map((c) => ({ at: c.createdAt, kind: "contact" as const, title: c.subject ? `Message: ${c.subject}` : "Sent a message" })),
    ...(v.newsletterSubAt ? [{ at: v.newsletterSubAt, kind: "newsletter" as const, title: "Joined the newsletter" }] : []),
  ].sort((a, b) => b.at.getTime() - a.at.getTime());

  const channel = classifyChannel({ refererDomain: v.firstRefererDomain, utmSource: v.firstUtmSource, utmMedium: v.firstUtmMedium });
  const ICON = { view: Eye, enquiry: Sparkles, reservation: Wallet, contact: MessageSquare, newsletter: Mail };
  const TONE = { view: "bg-zinc-100 text-zinc-500", enquiry: "bg-amber-50 text-amber-600", reservation: "bg-emerald-50 text-emerald-600", contact: "bg-sky-50 text-sky-600", newsletter: "bg-violet-50 text-violet-600" };

  return (
    <div className="mx-auto max-w-[1200px] px-4 py-8 sm:px-6 lg:px-8 lg:py-10">
      <Link href="/admin/visitors" className="inline-flex items-center gap-1.5 text-sm text-zinc-500 hover:text-zinc-900">
        <ArrowLeft className="size-4" /> All visitors
      </Link>
      <div className="mt-3">
        <PageHeader
          eyebrow={`Visitor · ${v.visitorId.slice(0, 8)}…`}
          title={v.email ?? `Visitor ${v.visitorId.slice(0, 6)}`}
          description={`First seen ${when(v.firstSeenAt)} · last seen ${when(v.lastSeenAt)} · ${v.sessionCount} visits · ${v.pageviews} page views`}
        />
      </div>

      <div className="mt-6 grid gap-4 md:grid-cols-3">
        <Info title="Location" rows={[["City", v.city], ["Region", v.region], ["Country", v.country], ["Coordinates", v.latitude && v.longitude ? `${v.latitude}, ${v.longitude}` : null]]} />
        <Info title="Device" rows={[["Type", v.device], ["Browser", v.browser], ["System", v.os], ["Flag", v.isLikelyBot ? "Likely bot" : "Human"]]} />
        <Info
          title="How they found us"
          rows={[
            ["Channel", CHANNEL_LABEL[channel]],
            ["Referrer", v.firstRefererDomain],
            ["Campaign", [v.firstUtmSource, v.firstUtmMedium, v.firstUtmCampaign].filter(Boolean).join(" / ") || null],
            ["Landing page", v.firstLandingPage],
          ]}
        />
      </div>

      <Card className="mt-6" title={`Timeline · ${events.length}`}>
        {events.length ? (
          <ol className="grid gap-3">
            {events.map((e, i) => {
              const Icon = ICON[e.kind];
              const body = (
                <div className="flex items-start gap-3">
                  <span className={`grid size-8 flex-none place-items-center rounded-lg ${TONE[e.kind]}`}>
                    <Icon className="size-4" />
                  </span>
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-sm font-medium text-zinc-800">{e.title}</p>
                    {e.detail ? <p className="text-xs text-zinc-400">{e.detail}</p> : null}
                  </div>
                  <span className="flex-none text-xs text-zinc-400">{when(e.at)}</span>
                </div>
              );
              return <li key={i}>{e.href ? <Link href={e.href} className="block rounded-lg hover:bg-zinc-50">{body}</Link> : body}</li>;
            })}
          </ol>
        ) : (
          <p className="text-sm text-zinc-400">Nothing recorded yet.</p>
        )}
      </Card>
    </div>
  );
}

function Info({ title, rows }: { title: string; rows: [string, string | null | undefined][] }) {
  return (
    <Card title={title}>
      <dl className="grid gap-2 text-sm">
        {rows.map(([k, val]) => (
          <div key={k} className="flex justify-between gap-3">
            <dt className="text-zinc-500">{k}</dt>
            <dd className="min-w-0 truncate text-right font-medium text-zinc-800">{val || "—"}</dd>
          </div>
        ))}
      </dl>
    </Card>
  );
}
