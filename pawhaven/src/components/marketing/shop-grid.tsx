"use client";

import * as React from "react";
import Link from "next/link";
import Image from "next/image";
import { ArrowLeft, ArrowRight, ShoppingBag } from "lucide-react";
import { cn, formatCurrency } from "@/lib/utils";
import type { ProductCardData } from "@/components/marketing/product-card";
import { HoverVideo } from "@/components/marketing/hover-video";

interface ShopGridProps {
  products: ProductCardData[];
  /** Total active products (across the whole shop). Falls back to products.length. */
  totalCount?: number;
}

export function ShopGrid({ products, totalCount }: ShopGridProps) {
  const trackRef = React.useRef<HTMLUListElement>(null);
  const [canScrollLeft, setCanScrollLeft] = React.useState(false);
  const [canScrollRight, setCanScrollRight] = React.useState(true);

  // Re-evaluate which arrows should be active whenever the track scrolls or
  // the viewport resizes. Endpoints get a small fudge factor so smooth-snap
  // landing on the very edge still disables the button cleanly.
  const updateScrollState = React.useCallback(() => {
    const el = trackRef.current;
    if (!el) return;
    setCanScrollLeft(el.scrollLeft > 4);
    setCanScrollRight(
      el.scrollLeft + el.clientWidth < el.scrollWidth - 4,
    );
  }, []);

  React.useEffect(() => {
    const el = trackRef.current;
    if (!el) return;
    updateScrollState();
    el.addEventListener("scroll", updateScrollState, { passive: true });
    window.addEventListener("resize", updateScrollState);
    return () => {
      el.removeEventListener("scroll", updateScrollState);
      window.removeEventListener("resize", updateScrollState);
    };
  }, [updateScrollState, products.length]);

  // Advance by exactly one card width (including the flex gap).
  const scrollByCard = (direction: 1 | -1) => {
    const el = trackRef.current;
    if (!el) return;
    const firstItem = el.querySelector("li");
    const itemWidth =
      firstItem?.getBoundingClientRect().width ?? 280;
    const gap = parseFloat(getComputedStyle(el).gap || "16") || 16;
    el.scrollBy({
      left: (itemWidth + gap) * direction,
      behavior: "smooth",
    });
  };

  if (products.length === 0) return null;

  const count = totalCount ?? products.length;

  return (
    <section className="grain relative isolate overflow-hidden border-t border-ink/10 bg-cream-50">
      {/* Soft brand accents */}
      <div
        aria-hidden
        className="pointer-events-none absolute -left-32 top-1/3 h-[420px] w-[420px] rounded-full bg-terracotta/[0.08] [mask-image:radial-gradient(closest-side,#000,transparent)]"
      />
      <div
        aria-hidden
        className="pointer-events-none absolute -right-24 -bottom-24 h-[360px] w-[360px] rounded-full bg-teal-soft/40 [mask-image:radial-gradient(closest-side,#000,transparent)]"
      />

      <div className="container relative py-8 md:py-12">
        <div className="grid gap-7 lg:grid-cols-[300px_1fr] lg:gap-12">
          {/* LEFT — intro panel */}
          <div className="lg:max-w-[300px]">
            <span className="inline-flex items-center gap-2 font-mono text-[10px] uppercase tracking-[0.22em] text-ink-muted">
              <span className="grid h-6 w-6 place-items-center rounded-full bg-ink/5 text-ink">
                <ShoppingBag className="h-3 w-3" aria-hidden />
              </span>
              The shop
            </span>
            <h2 className="mt-3 font-display text-3xl leading-[1.02] tracking-tight sm:text-4xl md:text-5xl">
              Everyday gear,
              <br />
              picked by us.
            </h2>
            <p className="mt-3 max-w-[420px] text-sm leading-relaxed text-ink-muted lg:max-w-[280px]">
              Curated supplies from brands we trust. Every purchase helps fund
              medical care for dogs still waiting.
            </p>
            <Link
              href="/shop"
              className="group mt-5 inline-flex items-center gap-2 rounded-full bg-terracotta px-5 py-3 text-xs font-bold uppercase tracking-[0.18em] text-cream-50 shadow-[0_18px_40px_-18px_rgba(226,114,91,0.55)] transition hover:bg-terracotta-dark sm:px-6"
            >
              Shop the collection
              <ArrowRight className="h-4 w-4 transition group-hover:translate-x-0.5" />
            </Link>

            {/* Desktop: count + arrows live in the sidebar */}
            <div className="hidden lg:block">
              <Link
                href="/shop"
                className="group mt-5 inline-flex items-center gap-2 text-[11px] font-bold uppercase tracking-[0.2em] text-ink-muted transition hover:text-ink"
              >
                <span className="font-display text-lg font-semibold tracking-tight text-ink">
                  {count}
                </span>
                {count === 1 ? "product in the shop" : "products in the shop"}
                <ArrowRight className="h-3 w-3 transition group-hover:translate-x-0.5" />
              </Link>

              <div className="mt-6 flex items-center gap-3">
                <ArrowButton
                  direction="left"
                  disabled={!canScrollLeft}
                  onClick={() => scrollByCard(-1)}
                />
                <ArrowButton
                  direction="right"
                  disabled={!canScrollRight}
                  onClick={() => scrollByCard(1)}
                />
              </div>
            </div>
          </div>

          {/* RIGHT — horizontal product carousel + mobile-only controls */}
          <div className="relative">
            <div className="-mr-5 lg:-mr-8">
              <ul
                ref={trackRef}
                className="flex snap-x snap-mandatory gap-4 overflow-x-auto pr-5 pb-2 [scrollbar-width:none] lg:gap-5 lg:pr-8 [&::-webkit-scrollbar]:hidden"
              >
                {products.map((p) => (
                  <li
                    key={p.slug}
                    className="w-[78%] max-w-[280px] shrink-0 snap-start sm:w-[260px] lg:w-[290px]"
                  >
                    <ShopCarouselCard product={p} />
                  </li>
                ))}
              </ul>
            </div>

            {/* Mobile: count (left) + arrows (right) — sit below the carousel */}
            <div className="mt-5 flex items-center justify-between gap-4 lg:hidden">
              <Link
                href="/shop"
                className="group inline-flex items-center gap-2 text-[11px] font-bold uppercase tracking-[0.2em] text-ink-muted transition hover:text-ink"
              >
                <span className="font-display text-base font-semibold tracking-tight text-ink">
                  {count}
                </span>
                {count === 1 ? "product" : "products"}
                <ArrowRight className="h-3 w-3 transition group-hover:translate-x-0.5" />
              </Link>
              <div className="flex items-center gap-2">
                <ArrowButton
                  direction="left"
                  disabled={!canScrollLeft}
                  onClick={() => scrollByCard(-1)}
                />
                <ArrowButton
                  direction="right"
                  disabled={!canScrollRight}
                  onClick={() => scrollByCard(1)}
                />
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

function ArrowButton({
  direction,
  disabled,
  onClick,
}: {
  direction: "left" | "right";
  disabled: boolean;
  onClick: () => void;
}) {
  const Icon = direction === "left" ? ArrowLeft : ArrowRight;
  return (
    <button
      type="button"
      onClick={onClick}
      disabled={disabled}
      aria-label={direction === "left" ? "Previous products" : "Next products"}
      className={cn(
        "grid h-10 w-10 place-items-center rounded-full border border-ink/15 bg-cream-50 text-ink-muted transition",
        "hover:border-ink/40 hover:text-ink",
        "disabled:cursor-not-allowed disabled:opacity-30 disabled:hover:border-ink/15 disabled:hover:text-ink-muted",
      )}
    >
      <Icon className="h-4 w-4" />
    </button>
  );
}

function ShopCarouselCard({ product }: { product: ProductCardData }) {
  return (
    <article className="flex h-full flex-col">
      {/* Image area — sage backdrop */}
      <div className="relative aspect-square overflow-hidden rounded-[1.25rem] bg-sage-light/55">
        <Link
          href={`/shop/${product.slug}`}
          className="block h-full w-full"
          aria-label={product.name}
        >
          {product.images[0] ? (
            <Image
              src={product.images[0]}
              alt={product.name}
              fill
              quality={90}
              sizes="(max-width: 640px) 60vw, 300px"
              className="object-contain p-7 transition-transform duration-700 ease-out group-hover:scale-[1.04]"
            />
          ) : null}
          {product.videoUrl ? <HoverVideo src={product.videoUrl} /> : null}
        </Link>
      </div>

      {/* Body */}
      <div className="mt-4 flex flex-1 flex-col gap-1.5">
        {product.category ? (
          <Link
            href={`/shop/category/${product.category.slug}`}
            className="text-[11px] font-bold uppercase tracking-[0.18em] text-terracotta-dark underline-offset-[3px] hover:underline"
          >
            {product.category.name}
          </Link>
        ) : null}

        <Link
          href={`/shop/${product.slug}`}
          className="text-[14px] leading-snug text-ink line-clamp-2 hover:underline underline-offset-4"
        >
          {product.name}
        </Link>

        <p className="mt-2 text-base font-semibold text-ink">
          {formatCurrency(product.basePriceCents)}
        </p>

        <Link
          href={`/shop/${product.slug}`}
          className={cn(
            "mt-3 inline-flex w-full items-center justify-center rounded-full border border-ink/30 px-4 py-2.5",
            "text-[11px] font-bold uppercase tracking-[0.18em] text-ink transition",
            "hover:border-ink hover:bg-ink hover:text-cream-50",
          )}
        >
          Add to cart
        </Link>
      </div>
    </article>
  );
}
