import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  images: {
    remotePatterns: [
      { protocol: "https", hostname: "images.unsplash.com" },
      { protocol: "https", hostname: "plus.unsplash.com" },
      { protocol: "https", hostname: "images.pexels.com" },
      /* Every pet photo is served from here — the local /public/pets originals
         were uploaded and purged, so without this next/image rejects the src. */
      { protocol: "https", hostname: "res.cloudinary.com", pathname: "/**" },
    ],
    // Crisper photos site-wide (default is 75). 90 is still well-compressed
    // but visibly sharper for hero photos and product shots.
    qualities: [75, 85, 90, 95],
    formats: ["image/avif", "image/webp"],
  },
  experimental: {
    serverActions: {
      bodySizeLimit: "2mb",
    },
  },
};

export default nextConfig;
