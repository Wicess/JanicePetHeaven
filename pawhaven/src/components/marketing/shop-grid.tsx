import Link from "next/link";
import Image from "next/image";
import { ArrowRight, ShoppingBag } from "lucide-react";
import { ProductCard, type ProductCardData } from "@/components/marketing/product-card";

export function ShopGrid({ products }: { products: ProductCardData[] }) {
  if (products.length === 0) return null;

  return (
    <section className="relative isolate overflow-hidden border-t border-ink/10">
      {/* Background photo */}
      <div aria-hidden className="absolute inset-0 -z-10">
        <Image
          src="/images/shop-bg.jpg"
          alt=""
          fill
          sizes="100vw"
          className="object-cover"
          priority={false}
        />
        {/* Light wash — keeps the photo clearly visible while the product
            cards remain readable on top */}
        <div className="absolute inset-0 bg-gradient-to-b from-cream-50/55 via-cream-50/35 to-cream-50/65" />
        {/* Soft color accents */}
        <div className="absolute -left-32 top-1/3 h-[420px] w-[420px] rounded-full bg-terracotta/[0.10] blur-3xl" />
        <div className="absolute -right-24 -bottom-24 h-[360px] w-[360px] rounded-full bg-teal-soft/40 blur-3xl" />
      </div>

      <div className="container relative py-12 md:py-20">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <span className="inline-flex items-center gap-2 font-mono text-[10px] uppercase tracking-[0.22em] text-ink-muted">
              <span className="grid h-6 w-6 place-items-center rounded-full bg-ink/5 text-ink">
                <ShoppingBag className="h-3 w-3" aria-hidden />
              </span>
              The shop
            </span>
            <h2 className="mt-3 max-w-2xl font-display text-3xl leading-[1] tracking-tight sm:text-4xl md:text-5xl">
              Everyday gear, picked by us.
            </h2>
            <p className="mt-3 max-w-xl text-sm text-ink-muted sm:text-base">
              Curated supplies from brands we trust. Every purchase helps fund
              medical care for dogs still waiting.
            </p>
          </div>
          <Link
            href="/shop"
            className="group inline-flex items-center gap-1.5 rounded-full border border-ink/15 bg-cream-50/80 px-4 py-2 text-sm font-medium text-ink backdrop-blur transition hover:border-ink/30 hover:bg-cream-50"
          >
            Visit the shop
            <ArrowRight className="h-4 w-4 transition group-hover:translate-x-0.5" />
          </Link>
        </div>

        <ul className="mt-8 grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-4">
          {products.slice(0, 4).map((p) => (
            <li key={p.slug}>
              <ProductCard product={p} />
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
