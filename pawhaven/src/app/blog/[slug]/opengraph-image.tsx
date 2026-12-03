import { ImageResponse } from "next/og";
import { db } from "@/lib/db";
import { OgTemplate, OG_SIZE, ogPhoto } from "@/components/seo/og-template";

export const alt = "Janice Pet Heaven blog post";
export const size = OG_SIZE;
export const contentType = "image/png";

interface Props {
  params: { slug: string };
}

export default async function PostOgImage({ params }: Props) {
  const post = await db.blogPost.findUnique({
    where: { slug: params.slug },
    include: { category: true },
  });

  return new ImageResponse(
    (
      <OgTemplate
        eyebrow={`Journal · ${post?.category?.name ?? "Janice Pet Heaven"}`}
        title={post?.title ?? "Janice Pet Heaven Journal"}
        badge={post?.readingTimeMin ? `${post.readingTimeMin} min read` : "Read"}
        metaLine={post?.excerpt ?? undefined}
        imageUrl={await ogPhoto(post?.coverImage)}
      />
    ),
    size,
  );
}
