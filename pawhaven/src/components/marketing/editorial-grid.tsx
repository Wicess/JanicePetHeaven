"use client";

import Link from "next/link";
import Image from "next/image";
import { motion } from "framer-motion";
import { ArrowRight } from "lucide-react";
import { RevealStagger, revealItem } from "@/components/motion/reveal";

export interface EditorialItem {
  slug: string;
  title: string;
  excerpt: string | null;
  coverImage: string | null;
  readingTimeMin: number | null;
  publishedAt: Date | null;
  category: { name: string; slug: string } | null;
}

/**
 * Spruce Pets-style editorial grid: one feature card on the left, three
 * smaller stories on the right. Clean photos, prominent category eyebrows,
 * generous whitespace.
 */
export function EditorialGrid({ posts }: { posts: EditorialItem[] }) {
  if (posts.length === 0) return null;
  const [feature, ...rest] = posts;

  return (
    <section className="border-t border-ink/10 bg-cream-50">
      <div className="container py-10 md:py-16">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <span className="text-xs uppercase tracking-[0.18em] text-ink-muted">
              Stories & guides
            </span>
            <h2 className="mt-2 font-display text-3xl leading-[1] tracking-tight sm:text-4xl md:text-5xl">
              Reading for the road home.
            </h2>
          </div>
          <Link
            href="/blog"
            className="inline-flex items-center gap-1 text-sm font-medium text-ink underline-offset-4 hover:underline"
          >
            All stories <ArrowRight className="h-4 w-4" />
          </Link>
        </div>

        <RevealStagger
          delay={0.12}
          amount={0.15}
          className="mt-8 grid gap-8 lg:grid-cols-2"
        >
          {/* Feature */}
          <motion.div variants={revealItem}>
          <Link
            href={`/blog/${feature.slug}`}
            className="group flex flex-col"
          >
            <div className="relative aspect-[4/3] overflow-hidden rounded-[1.75rem] bg-cream-200">
              {feature.coverImage ? (
                <Image
                  src={feature.coverImage}
                  alt={feature.title}
                  fill
                  sizes="(max-width: 1024px) 100vw, 50vw"
                  className="object-cover transition-transform duration-700 ease-out group-hover:scale-[1.03]"
                />
              ) : null}
            </div>
            <div className="mt-6">
              {feature.category ? (
                <span className="text-xs uppercase tracking-[0.16em] text-terracotta-dark">
                  {feature.category.name}
                </span>
              ) : null}
              <h3 className="mt-3 font-display text-3xl leading-tight tracking-tight md:text-4xl">
                {feature.title}
              </h3>
              {feature.excerpt ? (
                <p className="mt-3 max-w-xl text-ink-muted">
                  {feature.excerpt}
                </p>
              ) : null}
              <p className="mt-4 text-xs text-ink-muted">
                {feature.readingTimeMin ?? 4} min read
                {feature.publishedAt
                  ? ` · ${new Intl.DateTimeFormat("en-US", {
                      month: "short",
                      day: "numeric",
                      year: "numeric",
                    }).format(feature.publishedAt)}`
                  : ""}
              </p>
            </div>
          </Link>
          </motion.div>

          {/* Side stories */}
          <motion.ul variants={revealItem} className="grid gap-6">
            {rest.slice(0, 3).map((post) => (
              <li key={post.slug}>
                <Link
                  href={`/blog/${post.slug}`}
                  className="group grid grid-cols-[110px_1fr] gap-4 sm:grid-cols-[180px_1fr] sm:gap-5"
                >
                  <div className="relative aspect-[4/3] overflow-hidden rounded-xl bg-cream-200 sm:rounded-2xl">
                    {post.coverImage ? (
                      <Image
                        src={post.coverImage}
                        alt={post.title}
                        fill
                        sizes="(max-width: 640px) 110px, 180px"
                        className="object-cover transition-transform duration-700 ease-out group-hover:scale-[1.05]"
                      />
                    ) : null}
                  </div>
                  <div className="flex flex-col justify-center">
                    {post.category ? (
                      <span className="text-[11px] uppercase tracking-[0.16em] text-terracotta-dark">
                        {post.category.name}
                      </span>
                    ) : null}
                    <h3 className="mt-1 font-display text-base leading-tight tracking-tight sm:text-lg md:text-xl">
                      {post.title}
                    </h3>
                    <p className="mt-2 text-xs text-ink-muted">
                      {post.readingTimeMin ?? 4} min read
                    </p>
                  </div>
                </Link>
              </li>
            ))}
          </motion.ul>
        </RevealStagger>
      </div>
    </section>
  );
}
