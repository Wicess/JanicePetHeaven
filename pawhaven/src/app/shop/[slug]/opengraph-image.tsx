import { ImageResponse } from "next/og";
import { db } from "@/lib/db";
import { OgTemplate, OG_SIZE, ogPhoto } from "@/components/seo/og-template";
import { formatCurrency } from "@/lib/utils";

export const alt = "Janice Pet Heaven product";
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
        eyebrow={`Shop · ${product?.category?.name ?? "Janice Pet Heaven"}`}
        title={product?.name ?? "Janice Pet Heaven Shop"}
        badge={
          product
            ? `From ${formatCurrency(product.basePriceCents)}`
            : undefined
        }
        metaLine={product?.shortDescription ?? undefined}
        imageUrl={await ogPhoto(product?.images[0])}
      />
    ),
    size,
  );
}
