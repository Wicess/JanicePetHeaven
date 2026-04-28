import Link from "next/link";
import Image from "next/image";
import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { ChevronLeft, Lock } from "lucide-react";
import { loadCart } from "@/lib/cart";
import { getSession } from "@/lib/auth";
import { CheckoutForm } from "@/app/checkout/checkout-form";
import { formatCurrency } from "@/lib/utils";

export const metadata: Metadata = {
  title: "Checkout",
  robots: { index: false },
};

export const dynamic = "force-dynamic";

export default async function CheckoutPage() {
  const cart = await loadCart();
  if (!cart || cart.items.length === 0) {
    redirect("/cart");
  }

  const session = await getSession();

  const shippingCents = cart.subtotalCents >= 5000 ? 0 : 700;
  const totalCents = cart.subtotalCents + shippingCents;

  return (
    <main className="grain flex-1">
      <div className="container py-10 md:py-14">
        <Link
          href="/cart"
          className="inline-flex items-center gap-1 text-sm text-ink-muted transition hover:text-ink"
        >
          <ChevronLeft className="h-4 w-4" />
          Back to cart
        </Link>

        <header className="mt-6">
          <span className="text-xs uppercase tracking-[0.18em] text-ink-muted">
            Checkout
          </span>
          <h1 className="mt-2 font-display text-5xl leading-[0.95] tracking-tight md:text-6xl">
            Almost done.
          </h1>
        </header>

        <div className="mt-10 grid gap-10 lg:grid-cols-[1.4fr_1fr] lg:gap-14">
          <CheckoutForm
            defaults={
              session
                ? { email: session.email, name: session.name ?? undefined }
                : undefined
            }
          />

          <aside className="flex flex-col gap-4">
            <div className="rounded-3xl border border-ink/10 bg-cream-50 p-6">
              <div className="flex items-center justify-between">
                <h2 className="font-display text-xl tracking-tight">
                  Order summary
                </h2>
                <span className="inline-flex items-center gap-1 text-xs text-ink-muted">
                  <Lock className="h-3.5 w-3.5" /> Encrypted
                </span>
              </div>
              <ul className="mt-5 flex flex-col divide-y divide-ink/10">
                {cart.items.map((item) => (
                  <li key={item.id} className="flex gap-3 py-3">
                    <div className="relative h-14 w-14 flex-shrink-0 overflow-hidden rounded-xl bg-cream-200">
                      {item.image ? (
                        <Image
                          src={item.image}
                          alt={item.productName}
                          fill
                          sizes="56px"
                          className="object-cover"
                        />
                      ) : null}
                    </div>
                    <div className="flex-1 text-sm">
                      <p className="font-medium text-ink">
                        {item.productName}
                      </p>
                      <p className="text-xs text-ink-muted">
                        {item.variantName} × {item.quantity}
                      </p>
                    </div>
                    <p className="text-sm">
                      {formatCurrency(item.unitPriceCents * item.quantity)}
                    </p>
                  </li>
                ))}
              </ul>
              <dl className="mt-5 grid gap-2 border-t border-ink/10 pt-5 text-sm">
                <Row label="Subtotal" value={formatCurrency(cart.subtotalCents)} />
                <Row
                  label="Shipping"
                  value={
                    shippingCents === 0
                      ? "Free"
                      : formatCurrency(shippingCents)
                  }
                />
                <hr className="border-ink/10" />
                <Row
                  label="Total"
                  value={formatCurrency(totalCents)}
                  bold
                />
              </dl>
            </div>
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
