"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import { Check, ShoppingBag } from "lucide-react";
import { addToCart } from "@/app/actions/cart";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { cn, formatCurrency } from "@/lib/utils";
import { refreshMe } from "@/components/layout/me-provider";

interface Variant {
  id: string;
  name: string;
  priceCents: number;
  inventoryQty: number;
}

export function ProductPurchase({ variants }: { variants: Variant[] }) {
  const router = useRouter();
  const initialId =
    variants.find((v) => v.inventoryQty > 0)?.id ?? variants[0]?.id ?? "";
  const [selectedId, setSelectedId] = React.useState(initialId);
  const [qty, setQty] = React.useState(1);
  const [pending, startTransition] = React.useTransition();
  const [added, setAdded] = React.useState(false);
  const [error, setError] = React.useState<string | null>(null);

  const variant = variants.find((v) => v.id === selectedId) ?? variants[0];
  const inStock = variant && variant.inventoryQty > 0;

  const onAdd = () => {
    if (!variant) return;
    setError(null);
    startTransition(async () => {
      const result = await addToCart(variant.id, qty);
      refreshMe();
      if (!result.ok) {
        setError(result.error ?? "Could not add to cart");
        return;
      }
      setAdded(true);
      window.setTimeout(() => setAdded(false), 1800);
      router.refresh();
    });
  };

  if (!variant) {
    return (
      <p className="text-sm text-ink-muted">
        This product has no variants set up yet.
      </p>
    );
  }

  return (
    <div className="flex flex-col gap-6">
      <div>
        <p className="font-display text-4xl tracking-tight">
          {formatCurrency(variant.priceCents)}
        </p>
        <p className="mt-1 text-xs text-ink-muted">
          {inStock
            ? `${variant.inventoryQty} in stock`
            : "Sold out — check back soon"}
        </p>
      </div>

      {variants.length > 1 ? (
        <div className="grid gap-3">
          <Label>Choose option</Label>
          <div className="flex flex-wrap gap-2">
            {variants.map((v) => {
              const active = v.id === selectedId;
              const out = v.inventoryQty <= 0;
              return (
                <button
                  key={v.id}
                  type="button"
                  onClick={() => setSelectedId(v.id)}
                  disabled={out}
                  className={cn(
                    "rounded-full border px-4 py-2 text-sm font-medium transition",
                    "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ink",
                    active
                      ? "border-ink bg-ink text-cream-50"
                      : "border-ink/15 bg-cream-50 text-ink hover:border-ink/40",
                    out ? "opacity-40 line-through" : "",
                  )}
                >
                  {v.name}
                </button>
              );
            })}
          </div>
        </div>
      ) : null}

      <div className="grid gap-3">
        <Label htmlFor="qty">Quantity</Label>
        <div className="inline-flex items-center gap-1 rounded-full border border-ink/15 bg-cream-50 p-1">
          <button
            type="button"
            onClick={() => setQty((q) => Math.max(1, q - 1))}
            aria-label="Decrease quantity"
            className="grid h-8 w-8 place-items-center rounded-full hover:bg-ink/5"
          >
            −
          </button>
          <input
            id="qty"
            value={qty}
            onChange={(e) =>
              setQty(Math.max(1, Number(e.target.value) || 1))
            }
            inputMode="numeric"
            className="w-10 bg-transparent text-center text-sm outline-none"
          />
          <button
            type="button"
            onClick={() =>
              setQty((q) => Math.min(variant.inventoryQty, q + 1))
            }
            aria-label="Increase quantity"
            className="grid h-8 w-8 place-items-center rounded-full hover:bg-ink/5"
          >
            +
          </button>
        </div>
      </div>

      <div className="flex flex-col gap-2">
        <Button
          type="button"
          size="lg"
          onClick={onAdd}
          disabled={!inStock}
          loading={pending}
        >
          {added ? (
            <>
              <Check className="h-4 w-4" /> Added to cart
            </>
          ) : (
            <>
              <ShoppingBag className="h-4 w-4" />
              {inStock ? "Add to cart" : "Sold out"}
            </>
          )}
        </Button>
        {error ? (
          <p className="text-sm text-red-600" role="alert">
            {error}
          </p>
        ) : null}
        {added ? (
          <a
            href="/cart"
            className="text-center text-sm text-ink-muted underline-offset-4 hover:underline"
          >
            View cart →
          </a>
        ) : null}
      </div>
    </div>
  );
}
