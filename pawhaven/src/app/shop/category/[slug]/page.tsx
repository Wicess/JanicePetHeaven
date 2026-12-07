import Link from "next/link";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { ChevronLeft } from "lucide-react";
import { db } from "@/lib/db";
import { ProductCard } from "@/components/marketing/product-card";

// Cached and rebuilt at most every 5 minutes; admin edits revalidate it at once.
export const revalidate = 300;
// Empty list: each page is built on its first visit, then served from cache.
export async function generateStaticParams() {
  return [];
}

interface PageProps {
  params: Promise<{ slug: string }>;
}

export async function generateMetadata({
  params,
}: PageProps): Promise<Metadata> {
  const { slug } = await params;
  const cat = await db.productCategory.findUnique({ where: { slug } });
  if (!cat) return { title: "Category not found" };
  return {
    title: `${cat.name} · Puppy Supplies`,
    description: cat.description ?? `${cat.name} we use and recommend for new French Bulldog, Cavapoo, Poodle and Dachshund puppies.`,
    alternates: { canonical: `/shop/category/${slug}` },
    openGraph: {
      title: `${cat.name} · Puppy Supplies`,
      description: cat.description ?? `${cat.name} we use and recommend for new French Bulldog, Cavapoo, Poodle and Dachshund puppies.`,
      url: `/shop/category/${slug}`,
    },
  };
}

export default async function ShopCategoryPage({ params }: PageProps) {
  const { slug } = await params;

  const [category, allCategories] = await Promise.all([
    db.productCategory.findUnique({
      where: { slug },
      include: {
        products: {
          where: { isActive: true },
          include: { category: true },
          orderBy: [{ isFeatured: "desc" }, { createdAt: "desc" }],
        },
      },
    }),
    db.productCategory.findMany({
      orderBy: { sortOrder: "asc" },
      include: {
        _count: {
          select: { products: { where: { isActive: true } } },
        },
      },
    }),
  ]);

  if (!category) notFound();

  return (
    <main className="flex-1">
      <header className="border-b border-ink/10 bg-cream-100">
        <div className="container py-12 md:py-16">
          <Link
            href="/shop"
            className="inline-flex items-center gap-1 text-sm text-ink-muted transition hover:text-ink"
          >
            <ChevronLeft className="h-4 w-4" />
            All products
          </Link>
          <span className="mt-6 inline-block text-xs uppercase tracking-[0.18em] text-ink-muted">
            Shop · category
          </span>
          <h1 className="mt-3 max-w-3xl font-display text-[clamp(2.5rem,6vw,5rem)] leading-[0.95] tracking-tight">
            {category.name}
          </h1>
          {category.description ? (
            <p className="mt-4 max-w-2xl text-ink-muted">
              {category.description}
            </p>
          ) : null}
          <p className="mt-6 text-sm text-ink-muted">
            {category.products.length}{" "}
            {category.products.length === 1 ? "product" : "products"}
          </p>
        </div>
      </header>

      <section className="container py-10 md:py-14">
        <nav
          aria-label="Shop categories"
          className="flex flex-wrap items-center gap-2"
        >
          <Link href="/shop" className={cls(false)}>
            All
          </Link>
          {allCategories.map((c) => (
            <Link
              key={c.id}
              href={`/shop/category/${c.slug}`}
              className={cls(c.slug === slug)}
            >
              {c.name}
              <span className="ml-1.5 text-[11px] opacity-70">
                {c._count.products}
              </span>
            </Link>
          ))}
        </nav>

        {category.products.length === 0 ? (
          <p className="mt-12 rounded-3xl border border-dashed border-ink/15 bg-cream-50 p-10 text-center text-sm text-ink-muted">
            Nothing in this category yet — check back soon.
          </p>
        ) : (
          <ul className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
            {category.products.map((p) => (
              <li key={p.id}>
                <ProductCard
                  product={{
                    slug: p.slug,
                    name: p.name,
                    shortDescription: p.shortDescription,
                    basePriceCents: p.basePriceCents,
                    images: p.images,
                    videoUrl: p.videoUrl,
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
