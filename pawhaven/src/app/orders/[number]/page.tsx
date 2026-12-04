import Link from "next/link";
import Image from "next/image";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { CheckCircle2, Mail, MapPin, Package, Truck } from "lucide-react";
import { db } from "@/lib/db";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { formatCurrency } from "@/lib/utils";

export const metadata: Metadata = {
  title: "Order confirmation",
  robots: { index: false },
};

export const dynamic = "force-dynamic";

interface PageProps {
  params: Promise<{ number: string }>;
}

const STATUS_LABEL: Record<string, { label: string; tone: "sage" | "warning" | "muted" }> = {
  PENDING: { label: "Awaiting payment", tone: "warning" },
  PAID: { label: "Paid", tone: "sage" },
  FULFILLED: { label: "Packing", tone: "warning" },
  SHIPPED: { label: "Shipped", tone: "sage" },
  DELIVERED: { label: "Delivered", tone: "sage" },
  CANCELED: { label: "Canceled", tone: "muted" },
  REFUNDED: { label: "Refunded", tone: "muted" },
};

export default async function OrderPage({ params }: PageProps) {
  const { number } = await params;
  const order = await db.order.findUnique({
    where: { number },
    include: {
      items: {
        include: {
          variant: {
            include: {
              product: { select: { slug: true, images: true } },
            },
          },
        },
      },
    },
  });
  if (!order) notFound();

  const status = STATUS_LABEL[order.status] ?? STATUS_LABEL.PAID;

  return (
    <main className="grain flex-1">
      <div className="container py-16 md:py-24">
        <div className="mx-auto max-w-3xl text-center">
          <span className="inline-flex items-center gap-2 rounded-full border border-sage-dark/30 bg-sage/15 px-4 py-1.5 text-xs uppercase tracking-[0.18em] text-sage-dark">
            <CheckCircle2 className="h-3.5 w-3.5" />
            Order confirmed
          </span>
          <h1 className="mt-7 font-display text-5xl leading-[0.95] tracking-tight md:text-7xl">
            Thanks — we&apos;re on it.
          </h1>
          <p className="mt-5 text-lg text-ink-muted">
            Order{" "}
            <span className="font-mono text-ink">{order.number}</span> ·
            confirmation sent to{" "}
            <span className="text-ink">{order.email}</span>.
          </p>
        </div>

        <div className="mx-auto mt-14 grid max-w-4xl gap-8 lg:grid-cols-[1.6fr_1fr]">
          <section className="rounded-3xl border border-ink/10 bg-cream-50 p-6 md:p-8">
            <header className="flex items-center justify-between">
              <h2 className="font-display text-2xl tracking-tight">
                What you ordered
              </h2>
              <Badge variant={status.tone}>{status.label}</Badge>
            </header>
            <ul className="mt-5 flex flex-col divide-y divide-ink/10">
              {order.items.map((it) => {
                const photo = it.variant?.product.images[0];
                return (
                  <li key={it.id} className="flex gap-4 py-4">
                    <div className="relative h-20 w-20 flex-shrink-0 overflow-hidden rounded-2xl bg-cream-200">
                      {photo ? (
                        <Image
                          src={photo}
                          alt={it.productName}
                          fill
                          sizes="80px"
                          className="object-cover"
                        />
                      ) : null}
                    </div>
                    <div className="flex flex-1 flex-col">
                      {it.variant ? (
                        <Link
                          href={`/shop/${it.variant.product.slug}`}
                          className="font-display text-lg tracking-tight hover:underline"
                        >
                          {it.productName}
                        </Link>
                      ) : (
                        <p className="font-display text-lg tracking-tight">
                          {it.productName}
                        </p>
                      )}
                      <p className="text-xs text-ink-muted">
                        {it.variantName} × {it.quantity}
                      </p>
                    </div>
                    <p className="text-sm font-medium">
                      {formatCurrency(it.unitPriceCents * it.quantity)}
                    </p>
                  </li>
                );
              })}
            </ul>

            <dl className="mt-6 grid gap-2 border-t border-ink/10 pt-5 text-sm">
              <Row label="Subtotal" value={formatCurrency(order.subtotalCents)} />
              <Row
                label="Shipping"
                value={
                  order.shippingCents === 0
                    ? "Free"
                    : formatCurrency(order.shippingCents)
                }
              />
              <hr className="border-ink/10" />
              <Row
                label="Total"
                value={formatCurrency(order.totalCents)}
                bold
              />
            </dl>
          </section>

          <aside className="flex flex-col gap-4">
            <div className="rounded-3xl border border-ink/10 bg-cream-50 p-6">
              <h3 className="font-display text-base tracking-tight">
                Shipping to
              </h3>
              <div className="mt-3 flex items-start gap-2 text-sm text-ink-muted">
                <MapPin className="mt-0.5 h-4 w-4" />
                <p className="whitespace-pre-line">
                  {order.shippingName}
                  {"\n"}
                  {order.shippingLine1}
                  {order.shippingLine2 ? `\n${order.shippingLine2}` : ""}
                  {"\n"}
                  {[
                    order.shippingCity,
                    order.shippingState,
                    order.shippingPostalCode,
                  ]
                    .filter(Boolean)
                    .join(", ")}
                </p>
              </div>
            </div>

            <div className="rounded-3xl border border-ink/10 bg-cream-50 p-6">
              <h3 className="font-display text-base tracking-tight">
                What happens next
              </h3>
              <ul className="mt-3 flex flex-col gap-3 text-sm text-ink-muted">
                <li className="flex items-start gap-2">
                  <Mail className="mt-0.5 h-4 w-4" />
                  Confirmation email on its way.
                </li>
                <li className="flex items-start gap-2">
                  <Package className="mt-0.5 h-4 w-4" />
                  Packed within 1–2 business days.
                </li>
                <li className="flex items-start gap-2">
                  <Truck className="mt-0.5 h-4 w-4" />
                  Shipped via USPS or UPS Ground.
                </li>
              </ul>
            </div>

            <Link href="/shop">
              <Button variant="outline" className="w-full">
                Keep shopping
              </Button>
            </Link>
          </aside>
        </div>
      </div>
    </main>
  );
}

function Row({
  label,
  value,
  bold,
}: {
  label: string;
  value: string;
  bold?: boolean;
}) {
  return (
    <div className="flex items-center justify-between">
      <dt className={bold ? "font-medium text-ink" : "text-ink-muted"}>
        {label}
      </dt>
      <dd className={bold ? "font-display text-2xl tracking-tight" : "text-ink"}>
        {value}
      </dd>
    </div>
  );
}
