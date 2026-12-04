import Link from "next/link";
import { OrderStatusSelect } from "./order-status-select";
import { ArrowRight, Package, Truck } from "lucide-react";
import { db } from "@/lib/db";
import { Badge } from "@/components/ui/badge";
import { formatCurrency } from "@/lib/utils";

export const metadata = { title: "Shop" };
export const dynamic = "force-dynamic";

const STATUS_BADGE: Record<
  string,
  { label: string; variant: "sage" | "warning" | "muted" | "terracotta" }
> = {
  PENDING: { label: "Awaiting payment", variant: "warning" },
  PAID: { label: "Paid", variant: "sage" },
  FULFILLED: { label: "Packing", variant: "warning" },
  SHIPPED: { label: "Shipped", variant: "sage" },
  DELIVERED: { label: "Delivered", variant: "sage" },
  CANCELED: { label: "Canceled", variant: "muted" },
  REFUNDED: { label: "Refunded", variant: "muted" },
};

export default async function AdminShopPage() {
  const [orders, productCounts, totalsByStatus] = await Promise.all([
    db.order.findMany({
      orderBy: { createdAt: "desc" },
      include: { _count: { select: { items: true } } },
      take: 60,
    }),
    db.product.groupBy({
      by: ["isActive"],
      _count: { _all: true },
    }),
    db.order.groupBy({
      by: ["status"],
      _count: { _all: true },
      _sum: { totalCents: true },
    }),
  ]);

  const activeProducts =
    productCounts.find((c) => c.isActive)?._count._all ?? 0;
  const inactiveProducts =
    productCounts.find((c) => !c.isActive)?._count._all ?? 0;

  const totalRevenue = totalsByStatus
    .filter((s) =>
      ["PAID", "FULFILLED", "SHIPPED", "DELIVERED"].includes(s.status),
    )
    .reduce((sum, s) => sum + (s._sum.totalCents ?? 0), 0);
  const pendingFulfillment = totalsByStatus
    .filter((s) => ["PAID", "FULFILLED"].includes(s.status))
    .reduce((sum, s) => sum + s._count._all, 0);

  return (
    <div className="container py-10 md:py-14">
      <header>
        <span className="text-xs uppercase tracking-[0.18em] text-ink-muted">
          Admin
        </span>
        <h1 className="mt-2 font-display text-4xl tracking-tight md:text-5xl">
          Shop
        </h1>
        <p className="mt-2 text-sm text-ink-muted">
          {orders.length} order{orders.length === 1 ? "" : "s"} ·{" "}
          {activeProducts} active product
          {activeProducts === 1 ? "" : "s"}
        </p>
      </header>

      <section className="mt-8 grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-4">
        <Stat label="Total revenue" value={formatCurrency(totalRevenue)} />
        <Stat
          label="Awaiting fulfillment"
          value={pendingFulfillment.toString()}
          icon={Package}
        />
        <Stat
          label="Active products"
          value={activeProducts.toString()}
          hint={`${inactiveProducts} archived`}
        />
        <Stat
          label="Orders this period"
          value={orders.length.toString()}
        />
      </section>

      <section className="mt-12">
        <header className="flex items-center justify-between">
          <h2 className="font-display text-2xl tracking-tight">Orders</h2>
        </header>
        {orders.length === 0 ? (
          <p className="mt-6 rounded-3xl border border-dashed border-ink/15 bg-cream-50 p-8 text-center text-sm text-ink-muted">
            No orders yet. The shop is open whenever your customers are.
          </p>
        ) : (
          <ul className="mt-6 grid gap-3">
            {orders.map((order) => {
              const badge =
                STATUS_BADGE[order.status] ?? STATUS_BADGE.PENDING;
              return (
                <li key={order.id} className="flex items-center gap-3">
                  <Link
                    href={`/orders/${order.number}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="group flex min-w-0 flex-1 items-center gap-4 rounded-3xl border border-ink/10 bg-cream-50 p-4 transition hover:-translate-y-0.5 hover:border-ink/30"
                  >
                    <div className="grid h-12 w-12 flex-shrink-0 place-items-center rounded-full bg-cream-200 text-ink">
                      <Truck className="h-4 w-4" />
                    </div>
                    <div className="flex-1">
                      <div className="flex items-center gap-3">
                        <p className="font-mono text-sm tracking-tight">
                          {order.number}
                        </p>
                        <Badge variant={badge.variant}>{badge.label}</Badge>
                      </div>
                      <p className="mt-1 text-sm text-ink-muted">
                        {order.shippingName ?? order.email} ·{" "}
                        {order._count.items}{" "}
                        item{order._count.items === 1 ? "" : "s"} ·{" "}
                        {new Intl.DateTimeFormat("en-US", {
                          month: "short",
                          day: "numeric",
                          year: "numeric",
                        }).format(order.createdAt)}
                      </p>
                    </div>
                    <p className="font-display text-lg tracking-tight">
                      {formatCurrency(order.totalCents)}
                    </p>
                    <ArrowRight className="h-4 w-4 text-ink-muted transition group-hover:translate-x-0.5 group-hover:text-ink" />
                  </Link>
                  <OrderStatusSelect orderId={order.id} status={order.status} />
                </li>
              );
            })}
          </ul>
        )}
      </section>
    </div>
  );
}

function Stat({
  label,
  value,
  hint,
  icon: Icon,
}: {
  label: string;
  value: string;
  hint?: string;
  icon?: React.ElementType;
}) {
  return (
    <div className="min-w-0 rounded-3xl border border-ink/10 bg-cream-50 p-4 sm:p-6">
      <div className="flex items-center justify-between">
        <span className="text-xs uppercase tracking-[0.16em] text-ink-muted">
          {label}
        </span>
        {Icon ? (
          <span className="grid h-9 w-9 place-items-center rounded-full bg-cream-200 text-ink">
            <Icon className="h-4 w-4" aria-hidden />
          </span>
        ) : null}
      </div>
      <p className="mt-3 font-display text-2xl tracking-tight sm:mt-4 sm:text-3xl">{value}</p>
      {hint ? <p className="mt-1 text-xs text-ink-muted">{hint}</p> : null}
    </div>
  );
}
