import Link from "next/link";
import Image from "next/image";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { ChevronLeft, Truck, RefreshCcw, HandHeart } from "lucide-react";
import { db } from "@/lib/db";
import { ProductPurchase } from "@/components/marketing/product-purchase";
import { ProductCard } from "@/components/marketing/product-card";

export const dynamic = "force-dynamic";

interface PageProps {
  params: Promise<{ slug: string }>;
}

export async function generateMetadata({
  params,
}: PageProps): Promise<Metadata> {
  const { slug } = await params;
  const product = await db.product.findUnique({
    where: { slug },
    select: { name: true, shortDescription: true },
  });
  if (!product) return { title: "Product not found" };
  return {
    title: product.name,
    description:
      product.shortDescription ?? `${product.name} — AdoptSphere shop`,
    alternates: { canonical: `/shop/${slug}` },
    openGraph: {
      title: product.name,
      description: product.shortDescription ?? undefined,
      url: `/shop/${slug}`,
      type: "website",
    },
  };
}

export default async function ProductPage({ params }: PageProps) {
  const { slug } = await params;
  const product = await db.product.findUnique({
    where: { slug },
    include: {
      variants: { orderBy: { priceCents: "asc" } },
      category: true,
    },
  });
  if (!product) notFound();

  const related = await db.product.findMany({
    where: {
      isActive: true,
      id: { not: product.id },
      categoryId: product.categoryId,
    },
    include: { category: { select: { slug: true, name: true } } },
    take: 4,
  });

  return (
    <main className="grain flex-1">
      <nav aria-label="Breadcrumb" className="container pt-8">
        <Link
          href={
            product.category
              ? `/shop?category=${product.category.slug}`
              : "/shop"
          }
          className="inline-flex items-center gap-1 text-sm text-ink-muted transition hover:text-ink"
        >
          <ChevronLeft className="h-4 w-4" />
          {product.category ? product.category.name : "All products"}
        </Link>
      </nav>

      <section className="container py-10 md:py-14">
        <div className="grid gap-12 lg:grid-cols-2 lg:gap-16">
          <div className="flex flex-col gap-3">
            <div className="relative aspect-square overflow-hidden rounded-[2rem] bg-cream-200 shadow-[0_30px_60px_-30px_rgba(17,17,15,0.25)]">
              {product.images[0] ? (
                <Image
                  src={product.images[0]}
                  alt={product.name}
                  fill
                  priority
                  sizes="(max-width: 1024px) 100vw, 50vw"
                  className="object-cover"
                />
              ) : null}
            </div>
            {product.images.length > 1 ? (
              <div className="grid grid-cols-4 gap-2">
                {product.images.slice(0, 4).map((url) => (
                  <div
                    key={url}
                    className="relative aspect-square overflow-hidden rounded-2xl bg-cream-200"
                  >
                    <Image
                      src={url}
                      alt={product.name}
                      fill
                      sizes="120px"
                      className="object-cover"
                    />
                  </div>
                ))}
              </div>
            ) : null}
          </div>

          <div className="flex flex-col gap-8">
            <header>
              {product.category ? (
                <Link
                  href={`/shop?category=${product.category.slug}`}
                  className="text-xs uppercase tracking-[0.18em] text-ink-muted hover:text-ink"
                >
                  {product.category.name}
                </Link>
              ) : null}
              <h1 className="mt-3 font-display text-5xl leading-[1] tracking-tight md:text-6xl">
                {product.name}
              </h1>
              {product.shortDescription ? (
                <p className="mt-4 text-lg text-ink-muted">
                  {product.shortDescription}
                </p>
              ) : null}
            </header>

            <ProductPurchase
              variants={product.variants.map((v) => ({
                id: v.id,
                name: v.name,
                priceCents: v.priceCents,
                inventoryQty: v.inventoryQty,
              }))}
            />

            {product.description ? (
              <section>
                <h2 className="text-xs uppercase tracking-[0.16em] text-ink-muted">
                  Details
                </h2>
                <p className="mt-3 whitespace-pre-line leading-relaxed text-ink">
                  {product.description}
                </p>
              </section>
            ) : null}

            <ul className="grid gap-3 border-t border-ink/10 pt-6 text-sm">
              <li className="flex items-center gap-3 text-ink-muted">
                <Truck className="h-4 w-4" />
                Free U.S. shipping over $50 · local pickup in Austin
              </li>
              <li className="flex items-center gap-3 text-ink-muted">
                <RefreshCcw className="h-4 w-4" />
                30-day returns on unused items
              </li>
              <li className="flex items-center gap-3 text-ink-muted">
                <HandHeart className="h-4 w-4" />
                Every purchase funds medical care for dogs still waiting
              </li>
            </ul>
          </div>
        </div>
      </section>

      {related.length > 0 ? (
        <section className="border-t border-ink/10 bg-cream-50/60">
          <div className="container py-16 md:py-20">
            <h2 className="font-display text-3xl tracking-tight">
              You might also like
            </h2>
            <ul className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
              {related.map((p) => (
                <li key={p.id}>
                  <ProductCard
                    product={{
                      slug: p.slug,
                      name: p.name,
                      shortDescription: p.shortDescription,
                      basePriceCents: p.basePriceCents,
                      images: p.images,
                      isFeatured: p.isFeatured,
                      category: p.category
                        ? { name: p.category.name, slug: p.category.slug }
                        : null,
                    }}
                  />
                </li>
              ))}
            </ul>
          </div>
        </section>
      ) : null}
    </main>
  );
}
