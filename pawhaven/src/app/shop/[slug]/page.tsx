import Link from "next/link";
import Image from "next/image";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { ChevronLeft, Truck, RefreshCcw, BadgeCheck } from "lucide-react";
import { db } from "@/lib/db";
import { ProductPurchase } from "@/components/marketing/product-purchase";
import { ProductCard } from "@/components/marketing/product-card";
import { KENNEL, publicPhone } from "@/lib/kennel";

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
  const product = await db.product.findUnique({
    where: { slug },
    select: { name: true, shortDescription: true },
  });
  if (!product) return { title: "Product not found" };
  return {
    title: `${product.name} · Puppy Supplies`,
    description:
      product.shortDescription ?? `${product.name} we use and recommend for new French Bulldog, Cavapoo, Poodle and Dachshund puppies.`,
    alternates: { canonical: `/shop/${slug}` },
    openGraph: {
      title: `${product.name} · Puppy Supplies`,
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
                Free U.S. shipping over $50 · local pickup by arrangement
              </li>
              <li className="flex items-center gap-3 text-ink-muted">
                <RefreshCcw className="h-4 w-4" />
                30-day returns on unused items
              </li>
              <li className="flex items-center gap-3 text-ink-muted">
                <BadgeCheck className="h-4 w-4" />
                Used and recommended by our own kennel
              </li>
            </ul>
          </div>
        </div>
      </section>

      <ProductFaq />

      {related.length > 0 ? (
        <section className="border-t border-ink/10 bg-cream-50/60">
          <div className="container py-10 md:py-14">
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
          </div>
        </section>
      ) : null}
    </main>
  );
}

const PRODUCT_FAQ: { q: string; a: string }[] = [
  {
    q: "How to place an order",
    a: "Add items to your cart, then proceed to checkout. Sign in or check out as a guest — payment is processed securely at the final step.",
  },
  {
    q: "Payment methods",
    a: "Shop orders can be paid with Visa, Mastercard, American Express, Discover, and Apple Pay at our own checkout. All payments are PCI-compliant and encrypted in transit. Puppy deposits work differently: they are paid only by bank transfer, Zelle or cheque, to details we confirm with you by phone. See How we take payment on any puppy page.",
  },
  {
    q: "Track & manage my order",
    a: "Once your order ships, you'll receive an email with a tracking link. You can also see every past order any time from your account page.",
  },
  {
    q: "Delivery information",
    a: "Standard U.S. shipping arrives in 3–5 business days and is free on orders over $50. Local pickup is available by arrangement at the kennel.",
  },
  {
    q: "Returns, exchanges & order problems",
    a: `Unused items can be returned within 30 days for a full refund. If anything arrives damaged or incorrect, email ${KENNEL.inboxEmail} within 7 days and we'll make it right.`,
  },
  {
    q: "Contact & customer support",
    a: `Reach a human at ${KENNEL.inboxEmail}${publicPhone() ? ` or ${publicPhone()}` : ""} — we reply within two business days.`,
  },
];

function ProductFaq() {
  return (
    <section className="border-t border-ink/10">
      <div className="container py-12 md:py-16">
        <h2 className="text-center font-display text-3xl leading-tight tracking-tight md:text-4xl">
          <em className="italic text-terracotta">Frequently</em> Asked Questions
        </h2>
        <ul className="mx-auto mt-8 max-w-3xl divide-y divide-ink/10 border-y border-ink/10 md:mt-10">
          {PRODUCT_FAQ.map((item) => (
            <li key={item.q}>
              <details className="group [&[open]>summary>span:last-child]:rotate-45">
                <summary className="flex cursor-pointer list-none items-center justify-between gap-4 py-5">
                  <span className="text-base font-medium text-ink md:text-lg">
                    {item.q}
                  </span>
                  <span
                    aria-hidden
                    className="grid h-7 w-7 shrink-0 place-items-center text-xl text-ink transition-transform"
                  >
                    +
                  </span>
                </summary>
                <p className="pb-5 pr-10 text-sm leading-relaxed text-ink-muted">
                  {item.a}
                </p>
              </details>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
