import Link from "next/link";
import Image from "next/image";
import { Badge } from "@/components/ui/badge";
import { formatCurrency } from "@/lib/utils";

export interface ProductCardData {
  slug: string;
  name: string;
  shortDescription: string | null;
  basePriceCents: number;
  images: string[];
  isFeatured: boolean;
  category: { name: string; slug: string } | null;
}

export function ProductCard({ product }: { product: ProductCardData }) {
  return (
    <Link
      href={`/shop/${product.slug}`}
      className="group flex flex-col overflow-hidden rounded-3xl border border-ink/10 bg-cream-50 transition-[transform,border-color] duration-500 ease-out hover:-translate-y-1 hover:border-ink/25"
    >
      <div className="relative aspect-square overflow-hidden bg-cream-200">
        {product.images[0] ? (
          <Image
            src={product.images[0]}
            alt={product.name}
            fill
            sizes="(max-width: 768px) 100vw, (max-width: 1280px) 33vw, 25vw"
            className="object-cover transition-transform duration-700 ease-out group-hover:scale-105"
          />
        ) : null}
        {product.isFeatured ? (
          <Badge variant="terracotta" className="absolute left-4 top-4">
            Featured
          </Badge>
        ) : null}
      </div>
      <div className="flex flex-1 flex-col gap-2 p-5">
        {product.category ? (
          <span className="text-xs uppercase tracking-[0.16em] text-ink-muted">
            {product.category.name}
          </span>
        ) : null}
        <h3 className="font-display text-xl tracking-tight">
          {product.name}
        </h3>
        {product.shortDescription ? (
          <p className="line-clamp-2 text-sm text-ink-muted">
            {product.shortDescription}
          </p>
        ) : null}
        <p className="mt-auto pt-3 font-medium text-ink">
          From {formatCurrency(product.basePriceCents)}
        </p>
      </div>
    </Link>
  );
}
