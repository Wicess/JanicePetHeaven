"use client";

import * as React from "react";
import Link from "next/link";
import Image from "next/image";
import { ArrowLeft, ArrowRight, Heart, ShoppingBag } from "lucide-react";
import { cn, formatCurrency } from "@/lib/utils";
import type { ProductCardData } from "@/components/marketing/product-card";
import { HoverVideo } from "@/components/marketing/hover-video";

export function ShopGrid({ products }: { products: ProductCardData[] }) {
  const trackRef = React.useRef<HTMLUListElement>(null);

  const scrollBy = (dx: number) => {
    trackRef.current?.scrollBy({ left: dx, behavior: "smooth" });
  };

  if (products.length === 0) return null;

  return (
    <section className="grain relative isolate overflow-hidden border-t border-ink/10 bg-cream-50">
      {/* Soft brand accents */}
      <div
        aria-hidden
        className="pointer-events-none absolute -left-32 top-1/3 h-[420px] w-[420px] rounded-full bg-terracotta/[0.08] blur-3xl"
      />
      <div
        aria-hidden
        className="pointer-events-none absolute -right-24 -bottom-24 h-[360px] w-[360px] rounded-full bg-teal-soft/40 blur-3xl"
      />

      <div className="container relative py-12 md:py-16">
        <div className="grid gap-9 lg:grid-cols-[300px_1fr] lg:gap-12">
          {/* LEFT — intro panel */}
          <div className="lg:max-w-[300px]">
            <span className="inline-flex items-center gap-2 font-mono text-[10px] uppercase tracking-[0.22em] text-ink-muted">
              <span className="grid h-6 w-6 place-items-center rounded-full bg-ink/5 text-ink">
                <ShoppingBag className="h-3 w-3" aria-hidden />
              </span>
              The shop
            </span>
            <h2 className="mt-4 font-display text-[2.25rem] leading-[1.02] tracking-tight md:text-5xl">
              Everyday gear,
              <br />
              picked by us.
            </h2>
            <p className="mt-4 max-w-[280px] text-sm leading-relaxed text-ink-muted">
              Curated supplies from brands we trust. Every purchase helps fund
              medical care for dogs still waiting.
            </p>
            <Link
              href="/shop"
              className="group mt-6 inline-flex items-center gap-2 rounded-full bg-terracotta px-6 py-3 text-xs font-bold uppercase tracking-[0.18em] text-cream-50 shadow-[0_18px_40px_-18px_rgba(226,114,91,0.55)] transition hover:bg-terracotta-dark"
            >
              Shop the collection
              <ArrowRight className="h-4 w-4 transition group-hover:translate-x-0.5" />
            </Link>

            {/* Carousel arrow controls */}
            <div className="mt-7 flex items-center gap-3">
              <button
                type="button"
                onClick={() => scrollBy(-340)}
                aria-label="Previous products"
                className="grid h-10 w-10 place-items-center rounded-full border border-ink/15 bg-cream-50 text-ink-muted transition hover:border-ink/40 hover:text-ink"
              >
                <ArrowLeft className="h-4 w-4" />
              </button>
              <button
                type="button"
                onClick={() => scrollBy(340)}
                aria-label="Next products"
                className="grid h-10 w-10 place-items-center rounded-full border border-ink/15 bg-cream-50 text-ink-muted transition hover:border-ink/40 hover:text-ink"
              >
                <ArrowRight className="h-4 w-4" />
              </button>
            </div>
          </div>

          {/* RIGHT — horizontal product carousel */}
          <div className="relative -mr-5 lg:-mr-8">
            <ul
              ref={trackRef}
              className="flex snap-x snap-mandatory gap-4 overflow-x-auto pr-5 pb-2 [scrollbar-width:none] lg:gap-5 lg:pr-8 [&::-webkit-scrollbar]:hidden"
            >
              {products.map((p) => (
                <li
                  key={p.slug}
                  className="w-[240px] shrink-0 snap-start sm:w-[260px] lg:w-[290px]"
                >
                  <ShopCarouselCard product={p} />
                </li>
              ))}
            </ul>
          </div>
        </div>
      </div>
    </section>
  );
}

function ShopCarouselCard({ product }: { product: ProductCardData }) {
  return (
    <article className="flex h-full flex-col">
      {/* Image area — sage backdrop */}
      <div className="relative aspect-square overflow-hidden rounded-[1.25rem] bg-sage-light/55">
        <button
          type="button"
          aria-label={`Save ${product.name}`}
          className="absolute right-3 top-3 z-10 grid h-9 w-9 place-items-center rounded-full bg-cream-50/90 text-ink-muted shadow-[0_6px_16px_-6px_rgba(17,17,15,0.25)] backdrop-blur-sm transition hover:bg-cream-50 hover:text-terracotta"
        >
          <Heart className="h-4 w-4" />
        </button>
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
