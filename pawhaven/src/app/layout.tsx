import { PWA_CAPTURE_SCRIPT, ServiceWorkerRegistration } from "@/components/pwa/install-app";
import type { Metadata, Viewport } from "next";
import {
  Plus_Jakarta_Sans,
  Bricolage_Grotesque,
  Cormorant_Garamond,
  Inter,
} from "next/font/google";
import "./globals.css";
import { PageViewTracker } from "@/components/analytics/page-view-tracker";
import { SiteHeader } from "@/components/layout/site-header";
import { SiteFooter } from "@/components/layout/site-footer";
import { ConditionalChrome } from "@/components/layout/conditional-chrome";
import { ChatDeferred } from "@/components/chat/chat-deferred";
import { ScrollProgress } from "@/components/motion/scroll-progress";
import { JsonLd } from "@/components/seo/json-ld";
import { baseMetadata, siteJsonLd } from "@/lib/seo";
import { refreshKennelSettings } from "@/lib/kennel-settings";
import { refreshBreedPrograms } from "@/lib/breed-programs-store";
import { KENNEL } from "@/lib/kennel";
import { MeProvider } from "@/components/layout/me-provider";

const sans = Plus_Jakarta_Sans({
  variable: "--font-sans",
  subsets: ["latin"],
  display: "swap",
  weight: ["400", "500", "600", "700"],
});

const display = Bricolage_Grotesque({
  variable: "--font-display",
  subsets: ["latin"],
  display: "swap",
  weight: ["400", "500", "600", "700", "800"],
});

const serif = Cormorant_Garamond({
  // Rarely used: loaded where it appears, not preloaded on every page.
  preload: false,
  variable: "--font-serif",
  subsets: ["latin"],
  display: "swap",
  weight: ["400", "500", "600", "700"],
  style: ["normal", "italic"],
});

const body = Inter({
  // Rarely used: loaded where it appears, not preloaded on every page.
  preload: false,
  variable: "--font-body",
  subsets: ["latin"],
  display: "swap",
  weight: ["400", "500", "600"],
});

export const metadata: Metadata = baseMetadata;

export const viewport: Viewport = {
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#FAF7F2" },
    { media: "(prefers-color-scheme: dark)", color: "#11110F" },
  ],
  colorScheme: "light",
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
};

export default async function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  // Cheap (TTL-gated): keeps the admin-edited licence, phone and address
  // current on every render without each page having to ask.
  await Promise.all([refreshKennelSettings(), refreshBreedPrograms()]);
  // No cookies are read here: that is what lets every public page be served
  // from the edge cache. The header's account and cart state load in the
  // browser instead (MeProvider), and only for visitors who have either.
  return (
    <html
      lang="en-US"
      className={`${sans.variable} ${display.variable} ${serif.variable} ${body.variable} h-full`}
      suppressHydrationWarning
    >
      <head>
        <link rel="preconnect" href="https://images.unsplash.com" />
        <link rel="dns-prefetch" href="https://images.unsplash.com" />
        <meta name="apple-mobile-web-app-title" content={KENNEL.name} />
        <meta name="mobile-web-app-capable" content="yes" />
        {/* Catches Android's one-shot install event before React loads. */}
        <script dangerouslySetInnerHTML={{ __html: PWA_CAPTURE_SCRIPT }} />
      </head>
      <body className="min-h-full flex flex-col bg-cream-100 text-ink">
        <PageViewTracker />
        <ServiceWorkerRegistration />
        <a
          href="#main"
          className="sr-only focus:not-sr-only focus:absolute focus:left-4 focus:top-4 focus:z-50 focus:rounded-full focus:bg-ink focus:px-5 focus:py-2 focus:text-cream-50"
        >
          Skip to content
        </a>
        <JsonLd data={siteJsonLd()} id="site" />
        <ConditionalChrome>
          <ScrollProgress />
        </ConditionalChrome>
        <MeProvider>
          <ConditionalChrome>
            <SiteHeader />
          </ConditionalChrome>
          <div id="main" className="flex flex-1 flex-col">
            {children}
          </div>
          <ConditionalChrome>
            <SiteFooter />
          </ConditionalChrome>
        </MeProvider>
        {/* Live chat: loaded after idle, never on admin pages (chat-deferred.tsx). */}
        <ChatDeferred />
      </body>
    </html>
  );
}
