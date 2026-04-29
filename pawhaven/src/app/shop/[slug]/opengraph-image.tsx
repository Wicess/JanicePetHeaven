import { ImageResponse } from "next/og";
import { db } from "@/lib/db";
import { OgTemplate, OG_SIZE } from "@/components/seo/og-template";
import { formatCurrency } from "@/lib/utils";

export const alt = "AdoptSphere product";
export const size = OG_SIZE;
export const contentType = "image/png";

interface Props {
  params: { slug: string };
}

export default async function ProductOgImage({ params }: Props) {
  const product = await db.product.findUnique({
    where: { slug: params.slug },
    include: { category: true },
  });

  return new ImageResponse(
    (
      <OgTemplate
        eyebrow={`Shop · ${product?.category?.name ?? "AdoptSphere"}`}
        title={product?.name ?? "AdoptSphere Shop"}
        badge={
          product
            ? `From ${formatCurrency(product.basePriceCents)}`
            : undefined
        }
        metaLine={product?.shortDescription ?? undefined}
        imageUrl={product?.images[0] ?? null}
      />
    ),
    size,
  );
}
