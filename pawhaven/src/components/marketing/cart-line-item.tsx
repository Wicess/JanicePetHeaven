"use client";

import * as React from "react";
import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Trash2 } from "lucide-react";
import { removeCartItem, updateCartItem } from "@/app/actions/cart";
import { formatCurrency } from "@/lib/utils";
import { refreshMe } from "@/components/layout/me-provider";

interface Props {
  itemId: string;
  productSlug: string;
  productName: string;
  variantName: string;
  unitPriceCents: number;
  quantity: number;
  inventoryQty: number;
  image: string | null;
}

export function CartLineItem({
  itemId,
  productSlug,
  productName,
  variantName,
  unitPriceCents,
  quantity,
  inventoryQty,
  image,
}: Props) {
  const router = useRouter();
  const [pending, startTransition] = React.useTransition();
  const [qty, setQty] = React.useState(quantity);
  const [removing, setRemoving] = React.useState(false);

  const onChangeQty = (next: number) => {
    const cap = Math.max(1, Math.min(inventoryQty, next));
    setQty(cap);
    startTransition(async () => {
      await updateCartItem(itemId, cap);
      refreshMe();
      router.refresh();
    });
  };

  const onRemove = () => {
    setRemoving(true);
    startTransition(async () => {
      await removeCartItem(itemId);
      refreshMe();
      router.refresh();
    });
  };

  if (removing) return null;

  return (
    <li className="flex gap-4 border-b border-ink/10 py-5 last:border-b-0">
      <Link
        href={`/shop/${productSlug}`}
        className="relative h-24 w-24 flex-shrink-0 overflow-hidden rounded-2xl bg-cream-200"
      >
        {image ? (
          <Image
            src={image}
            alt={productName}
            fill
            sizes="96px"
            className="object-cover"
          />
        ) : null}
      </Link>

      <div className="flex flex-1 flex-col gap-2">
        <div className="flex items-start justify-between gap-3">
          <div>
            <Link
              href={`/shop/${productSlug}`}
              className="font-display text-lg tracking-tight text-ink hover:underline"
            >
              {productName}
            </Link>
            <p className="text-xs text-ink-muted">{variantName}</p>
          </div>
          <p className="font-medium text-ink">
            {formatCurrency(unitPriceCents * qty)}
          </p>
        </div>

        <div className="mt-auto flex items-center justify-between gap-3">
          <div className="inline-flex items-center gap-1 rounded-full border border-ink/15 bg-cream-50 p-1">
            <button
              type="button"
              onClick={() => onChangeQty(qty - 1)}
              disabled={pending || qty <= 1}
              aria-label="Decrease quantity"
              className="grid h-7 w-7 place-items-center rounded-full text-sm hover:bg-ink/5 disabled:opacity-30"
            >
              −
            </button>
            <span className="w-8 text-center text-sm">{qty}</span>
            <button
              type="button"
              onClick={() => onChangeQty(qty + 1)}
              disabled={pending || qty >= inventoryQty}
              aria-label="Increase quantity"
              className="grid h-7 w-7 place-items-center rounded-full text-sm hover:bg-ink/5 disabled:opacity-30"
            >
              +
            </button>
          </div>
          <button
            type="button"
            onClick={onRemove}
            disabled={pending}
            className="inline-flex items-center gap-1 text-xs text-ink-muted transition hover:text-red-600"
          >
            <Trash2 className="h-3.5 w-3.5" /> Remove
          </button>
        </div>
      </div>
    </li>
  );
}
