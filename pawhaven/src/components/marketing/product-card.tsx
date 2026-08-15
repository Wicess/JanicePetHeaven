import Link from "next/link";
import Image from "next/image";
import { ArrowRight } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { HoverVideo } from "@/components/marketing/hover-video";
import { cn, formatCurrency } from "@/lib/utils";

export interface ProductCardData {
  slug: string;
  name: string;
  shortDescription: string | null;
  basePriceCents: number;
  images: string[];
  videoUrl: string | null;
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
      // Hovering anywhere on the card drives the video preview — see HoverVideo.
      data-hover-root
      className={cn(
        "group flex h-full flex-col rounded-[1.5rem] bg-cream-50 p-2 sm:rounded-[1.75rem] sm:p-3",
        "border border-ink/5 transition-[transform,box-shadow,border-color]",
        "active:scale-[0.99] hover:-translate-y-1 hover:border-ink/10 hover:shadow-[0_30px_60px_-30px_rgba(17,17,15,0.18)]",
      )}
    >
      <div
        className={cn(
          "relative aspect-square overflow-hidden rounded-[1rem] sm:rounded-[1.25rem]",
          backdrop,
        )}
      >
        {product.images[0] ? (
          <Image
            src={product.images[0]}
            alt={product.name}
            fill
            quality={90}
            sizes="(max-width: 768px) 100vw, (max-width: 1280px) 33vw, 25vw"
            className="object-contain p-6 transition-transform duration-700 ease-out group-hover:scale-[1.05]"
          />
        ) : null}
        {product.videoUrl ? <HoverVideo src={product.videoUrl} /> : null}
        {product.isFeatured ? (
          <Badge
            variant="default"
            className="absolute left-3 top-3 z-[2] bg-cream-50 text-ink"
          >
            Featured
          </Badge>
        ) : null}
      </div>

      <div className="flex flex-1 flex-col gap-1.5 px-1 pb-1 pt-3 sm:gap-2 sm:px-2 sm:pb-2 sm:pt-4">
        {product.category ? (
          <span className="text-[11px] uppercase tracking-[0.16em] text-ink-muted">
            {product.category.name}
          </span>
        ) : null}
        <h3 className="font-display text-base leading-tight tracking-tight sm:text-lg md:text-xl">
          {product.name}
        </h3>
        {product.shortDescription ? (
          <p className="line-clamp-2 hidden text-sm text-ink-muted sm:block">
            {product.shortDescription}
          </p>
        ) : null}
        <div className="mt-auto flex items-center justify-between pt-2 sm:pt-3">
          <span className="text-sm font-medium text-ink sm:text-base">
            {formatCurrency(product.basePriceCents)}
          </span>
          <span className="hidden items-center gap-1 text-xs font-medium text-ink-muted underline-offset-4 group-hover:text-ink group-hover:underline sm:inline-flex">
            Shop <ArrowRight className="h-3.5 w-3.5" />
          </span>
        </div>
      </div>
    </Link>
  );
}
