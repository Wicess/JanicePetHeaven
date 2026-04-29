import { ImageResponse } from "next/og";
import { OgTemplate, OG_SIZE } from "@/components/seo/og-template";

export const alt = "AdoptSphere — A kinder way to find your dog";
export const size = OG_SIZE;
export const contentType = "image/png";

export default async function OpengraphImage() {
  return new ImageResponse(
    (
      <OgTemplate
        eyebrow="Adopt · Foster · Donate · United States"
        title="A kinder way to find your dog."
        badge="Find your match"
        metaLine="Adoption made simple, across the U.S."
        imageUrl="https://images.unsplash.com/photo-1583511655857-d19b40a7a54e?auto=format&fit=crop&w=1200&q=85"
      />
    ),
    size,
  );
}
