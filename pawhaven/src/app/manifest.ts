import type { MetadataRoute } from "next";
import { SITE } from "@/lib/seo";

/**
 * The installable-app manifest. Android/Chrome needs 192 + 512 icons and a
 * maskable icon to offer one-tap install; the screenshots upgrade Android's
 * plain "Add to home screen" dialog to the richer install sheet. iOS ignores
 * most of this and uses the apple-icon plus the appleWebApp metadata.
 */
export default function manifest(): MetadataRoute.Manifest {
  return {
    id: "/",
    name: `${SITE.name} · Puppies for sale`,
    short_name: SITE.name,
    description: SITE.description,
    start_url: "/?source=pwa",
    scope: "/",
    display: "standalone",
    display_override: ["standalone", "minimal-ui"],
    orientation: "portrait",
    background_color: "#FAF7F2",
    theme_color: "#FAF7F2",
    lang: SITE.language,
    dir: "ltr",
    categories: ["lifestyle", "shopping"],
    prefer_related_applications: false,
    icons: [
      { src: "/icons/icon-192.png", sizes: "192x192", type: "image/png", purpose: "any" },
      { src: "/icons/icon-512.png", sizes: "512x512", type: "image/png", purpose: "any" },
      { src: "/icons/maskable-192.png", sizes: "192x192", type: "image/png", purpose: "maskable" },
      { src: "/icons/maskable-512.png", sizes: "512x512", type: "image/png", purpose: "maskable" },
    ],
    shortcuts: [
      { name: "Puppies for sale", short_name: "Puppies", url: "/adopt?source=pwa-shortcut", icons: [{ src: "/icons/icon-192.png", sizes: "192x192" }] },
      { name: "Our breeds", short_name: "Breeds", url: "/breeds?source=pwa-shortcut", icons: [{ src: "/icons/icon-192.png", sizes: "192x192" }] },
      { name: "Contact us", short_name: "Contact", url: "/contact?source=pwa-shortcut", icons: [{ src: "/icons/icon-192.png", sizes: "192x192" }] },
    ],
    screenshots: [
      { src: "/screenshots/home-phone.jpg", sizes: "780x1688", type: "image/jpeg", form_factor: "narrow", label: "Puppies available now" },
      { src: "/screenshots/breeds-phone.jpg", sizes: "780x1688", type: "image/jpeg", form_factor: "narrow", label: "French Bulldogs, Cavapoos, Poodles and Dachshunds" },
      { src: "/screenshots/home-wide.jpg", sizes: "1440x900", type: "image/jpeg", form_factor: "wide", label: "Janice Pet Heaven on desktop" },
    ],
  };
}
