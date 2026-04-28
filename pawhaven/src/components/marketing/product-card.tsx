import Link from "next/link";
import Image from "next/image";
import { ArrowRight } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { cn, formatCurrency } from "@/lib/utils";

export interface ProductCardData {
  slug: string;
  name: string;
  shortDescription: string | null;
  basePriceCents: number;
  images: string[];
  isFeatured: boolean;
  category: { name: string; slug: string } | null;
}

const BACKDROPS = [
  "bg-amber-100",
  "bg-sage/30",
  "bg-terracotta/15",
  "bg-cream-200",
  "bg-sage-light/40",
];

function backdropFor(seed: string) {
  let n = 0;
  for (let i = 0; i < seed.length; i++) n = (n + seed.charCodeAt(i)) % 1024;
  return BACKDROPS[n % BACKDROPS.length];
}

export function ProductCard({ product }: { product: ProductCardData }) {
  const backdrop = backdropFor(product.slug);

  return (
    <Link
      href={`/shop/${product.slug}`}
      className={cn(
        "group flex h-full flex-col rounded-[1.75rem] bg-cream-50 p-3",
        "border border-ink/5 transition-[transform,box-shadow,border-color]",
        "hover:-translate-y-1 hover:border-ink/10 hover:shadow-[0_30px_60px_-30px_rgba(17,17,15,0.18)]",
      )}
    >
      <div
        className={cn(
          "relative aspect-square overflow-hidden rounded-[1.25rem]",
          backdrop,
        )}
      >
        {product.images[0] ? (
          <Image
            src={product.images[0]}
            alt={product.name}
            fill
            sizes="(max-width: 768px) 100vw, (max-width: 1280px) 33vw, 25vw"
            className="object-contain p-6 transition-transform duration-700 ease-out group-hover:scale-[1.05]"
          />
        ) : null}
        {product.isFeatured ? (
          <Badge
            variant="default"
            className="absolute left-3 top-3 bg-cream-50 text-ink"
          >
            Featured
          </Badge>
        ) : null}
      </div>

      <div className="flex flex-1 flex-col gap-2 px-2 pb-2 pt-4">
        {product.category ? (
          <span className="text-[11px] uppercase tracking-[0.16em] text-ink-muted">
            {product.category.name}
          </span>
        ) : null}
        <h3 className="font-display text-lg leading-tight tracking-tight md:text-xl">
          {product.name}
        </h3>
        {product.shortDescription ? (
          <p className="line-clamp-2 text-sm text-ink-muted">
            {product.shortDescription}
          </p>
        ) : null}
        <div className="mt-auto flex items-center justify-between pt-3">
          <span className="font-medium text-ink">
            {formatCurrency(product.basePriceCents)}
          </span>
          <span className="inline-flex items-center gap-1 text-xs font-medium text-ink-muted underline-offset-4 group-hover:text-ink group-hover:underline">
            Shop <ArrowRight className="h-3.5 w-3.5" />
          </span>
        </div>
      </div>
    </Link>
  );
}
