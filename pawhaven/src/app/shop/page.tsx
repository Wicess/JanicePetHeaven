import Link from "next/link";
import Image from "next/image";
import type { Metadata } from "next";
import type { Prisma } from "@prisma/client";
import { db } from "@/lib/db";
import { ProductCard } from "@/components/marketing/product-card";

export const metadata: Metadata = {
  title: "Puppy Supplies Shop",
  description:
    "Puppy supplies we use and recommend — collars, leashes, beds, bowls, toys and go-home starter kits for your new French Bulldog, Cavapoo or Poodle.",
  alternates: { canonical: "/shop" },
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
      <header>
        <div className="container py-10 md:py-14">
          <span className="font-mono text-[10px] uppercase tracking-[0.22em] text-ink-muted">
            The shop
          </span>
          <h1 className="mt-3 max-w-3xl font-display text-4xl leading-[0.98] tracking-tight md:text-6xl">
            {activeCategory
              ? activeCategory.name
              : (
                  <>
                    Things your dog will{" "}
                    <em className="italic text-terracotta">actually use.</em>
                  </>
                )}
          </h1>
          <p className="mt-4 max-w-2xl text-sm leading-relaxed text-ink-muted sm:text-base">
            Curated supplies from brands we use ourselves — the same beds,
            bowls and toys our puppies go home with.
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

      {/* Closing banner — wide landscape image, rounded */}
      <section className="container pb-12 md:pb-16">
        <div className="relative aspect-[16/6] w-full overflow-hidden rounded-[1.75rem] bg-cream-200 shadow-[0_30px_70px_-40px_rgba(17,17,15,0.3)] md:aspect-[16/5]">
          <Image
            src="/images/shop-bg.jpg"
            alt="Curated pet supplies — collars, leashes, beds, bowls, toys"
            fill
            quality={90}
            sizes="(max-width: 1280px) 100vw, 1280px"
            className="object-cover"
          />
        </div>
      </section>

      {/* Our Partners — text-style wordmark strip */}
      <PartnersStrip />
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

const PARTNERS: { name: string; styleClass: string }[] = [
  { name: "Wild One", styleClass: "font-display italic" },
  { name: "Maxbone", styleClass: "font-sans font-semibold tracking-wide" },
  { name: "Earth Rated", styleClass: "font-display tracking-tight" },
  { name: "Open Farm", styleClass: "font-sans font-bold uppercase tracking-[0.18em] text-[15px]" },
  { name: "Kurgo", styleClass: "font-sans font-extrabold tracking-tight" },
  { name: "Stella & Chewy's", styleClass: "font-display italic tracking-tight" },
];

function PartnersStrip() {
  return (
    <section className="border-y border-ink/10 bg-cream-100">
      <div className="container py-10 md:py-12">
        <h2 className="text-center font-display text-2xl tracking-tight md:text-3xl">
          Our Partners
        </h2>
        <ul className="mt-6 flex flex-wrap items-center justify-center gap-x-10 gap-y-6 sm:gap-x-12 md:mt-8 md:gap-x-16">
          {PARTNERS.map((p) => (
            <li
              key={p.name}
              className={`text-xl text-ink-muted/85 transition hover:text-ink md:text-2xl ${p.styleClass}`}
            >
              {p.name}
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
