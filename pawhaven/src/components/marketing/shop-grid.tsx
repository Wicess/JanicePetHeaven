import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { ProductCard, type ProductCardData } from "@/components/marketing/product-card";

export function ShopGrid({ products }: { products: ProductCardData[] }) {
  if (products.length === 0) return null;

  return (
    <section className="border-t border-ink/10">
      <div className="container py-16 md:py-24">
        <div className="flex flex-wrap items-end justify-between gap-6">
          <div>
            <span className="text-xs uppercase tracking-[0.18em] text-ink-muted">
              The shop
            </span>
            <h2 className="mt-2 max-w-2xl font-display text-4xl leading-[1] tracking-tight md:text-5xl">
              Everyday gear, picked by us.
            </h2>
            <p className="mt-4 max-w-xl text-ink-muted">
              Curated supplies from brands we trust. Every purchase helps fund
              medical care for dogs still waiting.
            </p>
          </div>
          <Link
            href="/shop"
            className="inline-flex items-center gap-1 text-sm font-medium text-ink underline-offset-4 hover:underline"
          >
            Visit the shop <ArrowRight className="h-4 w-4" />
          </Link>
        </div>

        <ul className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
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
