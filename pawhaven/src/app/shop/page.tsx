import Link from "next/link";
import type { Metadata } from "next";
import type { Prisma } from "@prisma/client";
import { db } from "@/lib/db";
import { ProductCard } from "@/components/marketing/product-card";

export const metadata: Metadata = {
  title: "Shop",
  description:
    "Curated pet supplies — collars, leashes, beds, bowls, toys, and adoption starter kits. Every purchase supports rescue.",
};

export const dynamic = "force-dynamic";

interface PageProps {
  searchParams: Promise<{ category?: string }>;
}

export default async function ShopPage({ searchParams }: PageProps) {
  const sp = await searchParams;
  const categorySlug = sp.category;

  const where: Prisma.ProductWhereInput = { isActive: true };
  if (categorySlug) {
    where.category = { slug: categorySlug };
  }

  const [categories, products] = await Promise.all([
    db.productCategory.findMany({
      orderBy: { sortOrder: "asc" },
      include: { _count: { select: { products: { where: { isActive: true } } } } },
    }),
    db.product.findMany({
      where,
      orderBy: [{ isFeatured: "desc" }, { createdAt: "desc" }],
      include: { category: { select: { slug: true, name: true } } },
    }),
  ]);

  const activeCategory = categories.find((c) => c.slug === categorySlug);

  return (
    <main className="grain flex-1">
      <header className="border-b border-ink/10">
        <div className="container py-12 md:py-16">
          <span className="text-xs uppercase tracking-[0.18em] text-ink-muted">
            Shop
          </span>
          <h1 className="mt-3 max-w-3xl font-display text-5xl leading-[0.95] tracking-tight md:text-7xl">
            {activeCategory
              ? activeCategory.name
              : (
                  <>
                    Things your dog will{" "}
                    <em className="italic text-terracotta">actually use.</em>
                  </>
                )}
          </h1>
          <p className="mt-5 max-w-2xl text-ink-muted">
            Curated supplies from brands we use ourselves. Every purchase helps
            fund medical care for dogs still waiting.
          </p>
        </div>
      </header>

      <section className="container py-10 md:py-14">
        <nav
          aria-label="Shop categories"
          className="flex flex-wrap items-center gap-2"
        >
          <Link
            href="/shop"
            className={cls(!categorySlug)}
          >
            All
          </Link>
          {categories.map((cat) => (
            <Link
              key={cat.id}
              href={`/shop?category=${cat.slug}`}
              className={cls(categorySlug === cat.slug)}
            >
              {cat.name}
              <span className="ml-1.5 text-[11px] opacity-70">
                {cat._count.products}
              </span>
            </Link>
          ))}
        </nav>

        {products.length === 0 ? (
          <div className="mt-12 rounded-3xl border border-dashed border-ink/15 bg-cream-50 p-10 text-center text-sm text-ink-muted">
            No products in this category yet.
          </div>
        ) : (
          <ul className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
            {products.map((p) => (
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
        )}
      </section>
    </main>
  );
}

function cls(active: boolean) {
  return [
    "inline-flex items-center rounded-full border px-4 py-2 text-sm font-medium transition",
    active
      ? "border-ink bg-ink text-cream-50"
      : "border-ink/10 bg-cream-50 text-ink hover:border-ink/40",
  ].join(" ");
}
