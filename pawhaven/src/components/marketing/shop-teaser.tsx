import Link from "next/link";
import Image from "next/image";
import { ArrowRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import { formatCurrency } from "@/lib/utils";

export interface ShopTeaserItem {
  slug: string;
  name: string;
  shortDescription: string | null;
  basePriceCents: number;
  images: string[];
}

export function ShopTeaser({ products }: { products: ShopTeaserItem[] }) {
  if (!products.length) return null;
  const [hero, ...rest] = products;
  return (
    <section className="border-t border-ink/10">
      <div className="container py-12 md:py-16">
        <div className="grid gap-10 lg:grid-cols-[1.3fr_1fr] lg:items-stretch">
          <Link
            href={`/shop/${hero.slug}`}
            className="group relative flex aspect-[4/5] overflow-hidden rounded-[2.5rem] bg-gradient-to-br from-cream-200 via-cream-100 to-sage-light lg:aspect-auto"
          >
            {hero.images[0] ? (
              <Image
                src={hero.images[0]}
                alt={hero.name}
                fill
                sizes="(max-width: 1024px) 100vw, 60vw"
                className="object-cover transition-transform duration-700 ease-out group-hover:scale-[1.03]"
              />
            ) : null}
            <div className="absolute inset-0 bg-gradient-to-t from-ink/55 via-transparent to-transparent" />
            <div className="relative mt-auto flex w-full items-end justify-between p-8 text-cream-50">
              <div>
                <span className="inline-flex rounded-full bg-cream-50/15 px-3 py-1 text-xs uppercase tracking-[0.18em] backdrop-blur">
                  Bundle
                </span>
                <h3 className="mt-4 max-w-md font-display text-4xl leading-tight tracking-tight md:text-5xl">
                  {hero.name}
                </h3>
                {hero.shortDescription ? (
                  <p className="mt-3 max-w-md text-sm text-cream-100/85">
                    {hero.shortDescription}
                  </p>
                ) : null}
              </div>
              <span className="font-display text-3xl tracking-tight">
                {formatCurrency(hero.basePriceCents)}
              </span>
            </div>
          </Link>

          <div className="flex flex-col justify-between gap-8 rounded-[2.5rem] border border-ink/10 bg-cream-50 p-8 md:p-10">
            <div>
              <span className="text-xs uppercase tracking-[0.18em] text-ink-muted">
                The shop
              </span>
              <h2 className="mt-3 font-display text-4xl leading-[0.95] tracking-tight md:text-5xl">
                Everything for the{" "}
                <em className="italic text-terracotta">first day home.</em>
              </h2>
              <p className="mt-5 text-ink-muted">
                Curated supplies from brands we use ourselves. Every purchase
                helps fund medical care for the dogs still waiting.
              </p>
            </div>

            <ul className="grid gap-3">
              {rest.slice(0, 4).map((p) => (
                <li key={p.slug}>
                  <Link
                    href={`/shop/${p.slug}`}
                    className="group flex items-center justify-between gap-4 rounded-2xl border border-ink/10 bg-cream-100/50 px-4 py-3 transition hover:border-ink/25"
                  >
                    <span className="text-sm font-medium text-ink">
                      {p.name}
                    </span>
                    <span className="inline-flex items-center gap-3 text-xs text-ink-muted">
                      {formatCurrency(p.basePriceCents)}
                      <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5" />
                    </span>
                  </Link>
                </li>
              ))}
            </ul>

            <Link href="/shop">
              <Button variant="outline" className="w-full">
                Shop everything <ArrowRight className="h-4 w-4" />
              </Button>
            </Link>
          </div>
        </div>
      </div>
    </section>
  );
}
