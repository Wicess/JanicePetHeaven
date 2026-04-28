import Link from "next/link";
import type { Metadata } from "next";
import { ArrowRight, ShoppingBag } from "lucide-react";
import { loadCart } from "@/lib/cart";
import { CartLineItem } from "@/components/marketing/cart-line-item";
import { Button } from "@/components/ui/button";
import { formatCurrency } from "@/lib/utils";

export const metadata: Metadata = {
  title: "Your cart",
  robots: { index: false },
};

export const dynamic = "force-dynamic";

export default async function CartPage() {
  const cart = await loadCart();
  const isEmpty = !cart || cart.items.length === 0;

  return (
    <main className="grain flex-1">
      <header className="border-b border-ink/10">
        <div className="container py-12 md:py-16">
          <span className="text-xs uppercase tracking-[0.18em] text-ink-muted">
            Your cart
          </span>
          <h1 className="mt-3 max-w-3xl font-display text-5xl leading-[0.95] tracking-tight md:text-7xl">
            {isEmpty ? "Cart is empty for now." : "Almost yours."}
          </h1>
          {!isEmpty ? (
            <p className="mt-4 text-ink-muted">
              {cart!.itemCount} item{cart!.itemCount === 1 ? "" : "s"} ·
              subtotal {formatCurrency(cart!.subtotalCents)}
            </p>
          ) : null}
        </div>
      </header>

      <section className="container py-12 md:py-16">
        {isEmpty ? <EmptyCart /> : <CartGrid cart={cart!} />}
      </section>
    </main>
  );
}

function EmptyCart() {
  return (
    <div className="mx-auto max-w-xl rounded-3xl border border-dashed border-ink/15 bg-cream-50 p-12 text-center">
      <ShoppingBag className="mx-auto h-7 w-7 text-ink-muted" />
      <p className="mt-5 font-display text-3xl tracking-tight">
        Nothing in here yet.
      </p>
      <p className="mt-2 text-ink-muted">
        Browse the shop — every purchase funds care for dogs still waiting.
      </p>
      <Link href="/shop" className="mt-6 inline-block">
        <Button>
          Visit the shop <ArrowRight className="h-4 w-4" />
        </Button>
      </Link>
    </div>
  );
}

function CartGrid({
  cart,
}: {
  cart: NonNullable<Awaited<ReturnType<typeof loadCart>>>;
}) {
  const shippingCents = cart.subtotalCents >= 5000 ? 0 : 700;
  const totalCents = cart.subtotalCents + shippingCents;

  return (
    <div className="grid gap-10 lg:grid-cols-[1.6fr_1fr] lg:gap-14">
      <ul className="rounded-3xl border border-ink/10 bg-cream-50 px-6 md:px-8">
        {cart.items.map((item) => (
          <CartLineItem
            key={item.id}
            itemId={item.id}
            productSlug={item.productSlug}
            productName={item.productName}
            variantName={item.variantName}
            unitPriceCents={item.unitPriceCents}
            quantity={item.quantity}
            inventoryQty={item.inventoryQty}
            image={item.image}
          />
        ))}
      </ul>

      <aside className="flex flex-col gap-4">
        <div className="rounded-3xl border border-ink/10 bg-cream-50 p-6 md:p-8">
          <h2 className="font-display text-2xl tracking-tight">Order summary</h2>
          <dl className="mt-6 grid gap-3 text-sm">
            <Row label="Subtotal" value={formatCurrency(cart.subtotalCents)} />
            <Row
              label="Shipping"
              value={
                shippingCents === 0 ? "Free" : formatCurrency(shippingCents)
              }
            />
            {shippingCents > 0 ? (
              <p className="text-xs text-ink-muted">
                Free shipping unlocks at $50.
              </p>
            ) : null}
            <hr className="border-ink/10" />
            <Row
              label="Estimated total"
              value={formatCurrency(totalCents)}
              bold
            />
          </dl>
          <Link href="/checkout" className="mt-6 block">
            <Button size="lg" className="w-full">
              Continue to checkout <ArrowRight className="h-4 w-4" />
            </Button>
          </Link>
          <Link
            href="/shop"
            className="mt-3 block text-center text-sm text-ink-muted underline-offset-4 hover:underline"
          >
            Keep shopping
          </Link>
        </div>

        <div className="rounded-3xl border border-ink/10 bg-cream-50 p-6 text-sm text-ink-muted">
          <p className="font-display text-base tracking-tight text-ink">
            Why buy here?
          </p>
          <p className="mt-2">
            Profits go to vet bills, foster supplies, and the cost of caring
            for dogs not yet ready for adoption.
          </p>
        </div>
      </aside>
    </div>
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
      <dd className={bold ? "font-display text-xl tracking-tight" : "text-ink"}>
        {value}
      </dd>
    </div>
  );
}
