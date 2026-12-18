import type { Metadata, Viewport } from "next";
import { Chakra_Petch, Vazirmatn } from "next/font/google";

import { AnalyticsRuntime } from "@/components/analytics";
import { MobileDock } from "@/components/mobile-dock";
import { MotionRuntime } from "@/components/motion-runtime";
import { SiteFooter } from "@/components/site-footer";
import { SiteHeader } from "@/components/site-header";
import { homeOpenGraph } from "@/lib/seo";
import { gtmId, optionalContact, site, verification } from "@/lib/site";
import { apiOrigin } from "@/lib/wp";

import "./globals.css";

const vazirmatn = Vazirmatn({
  subsets: ["arabic", "latin"],
  variable: "--font-vazir",
  display: "swap",
});

const chakra = Chakra_Petch({
  subsets: ["latin"],
  weight: ["500", "600", "700"],
  style: ["normal", "italic"],
  variable: "--font-chakra",
  display: "swap",
});

export const viewport: Viewport = {
  themeColor: "#060607",
  colorScheme: "dark",
};

export const metadata: Metadata = {
  metadataBase: new URL(site.url),
  title: {
    default: site.homeTitle,
    template: `%s | ${site.nameFa}`,
  },
  description: site.description,
  applicationName: site.nameFa,
  authors: [{ name: site.nameFa, url: site.url }],
  creator: site.nameFa,
  publisher: site.nameFa,
  category: "shopping",
  keywords: [
    "موتوتک",
    "MotoTec",
    "گجت موتورسواری",
    "بلوتوث کلاه کاسکت",
    "اینترکام موتور",
    "دستکش گرمایشی موتور",
    "دوربین ثبت وقایع",
    "لوازم جانبی موتورسیکلت",
  ],
  robots: {
    index: true,
    follow: true,
    googleBot: { index: true, follow: true, "max-image-preview": "large", "max-snippet": -1 },
  },
  openGraph: homeOpenGraph,
  twitter: {
    card: "summary_large_image",
    title: site.homeTitle,
    description: site.description,
    images: ["/images/night-ride.jpg"],
  },
  formatDetection: { telephone: true, email: false, address: false },
  // "Add to Home Screen" on iPhone: the store's name under the icon, full-screen launch.
  appleWebApp: { title: site.nameFa, capable: true, statusBarStyle: "black-translucent" },
  // Search Console / Bing Webmaster / Yandex ownership tags, set through .env when needed.
  verification: {
    google: verification.google || undefined,
    yandex: verification.yandex || undefined,
    other: verification.bing ? { "msvalidate.01": verification.bing } : undefined,
  },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  const origin = site.url.replace(/\/+$/, "");
  const sameAs = [optionalContact.instagram, optionalContact.telegram].filter(Boolean);
  const jsonLd = {
    "@context": "https://schema.org",
    "@graph": [
      {
        // The same @id is used by seo.php for every product seller and article publisher,
        // so search engines see one store behind the whole site.
        "@type": "OnlineStore",
        "@id": `${origin}/#organization`,
        name: site.nameFa,
        alternateName: site.nameEn,
        url: `${origin}/`,
        image: `${origin}/brand/logo.jpg`,
        logo: { "@type": "ImageObject", url: `${origin}/icon.png`, width: 512, height: 512 },
        description: site.description,
        slogan: site.slogan,
        telephone: site.phoneTel,
        ...(optionalContact.email ? { email: optionalContact.email } : {}),
        contactPoint: {
          "@type": "ContactPoint",
          telephone: site.phoneTel,
          contactType: "customer service",
          areaServed: "IR",
          availableLanguage: ["fa"],
        },
        currenciesAccepted: "IRR",
        areaServed: { "@type": "Country", name: "Iran" },
        sameAs,
      },
      {
        "@type": "WebSite",
        "@id": `${origin}/#website`,
        name: site.nameFa,
        alternateName: site.nameEn,
        url: `${origin}/`,
        inLanguage: "fa-IR",
        publisher: { "@id": `${origin}/#organization` },
        potentialAction: {
          "@type": "SearchAction",
          target: `${origin}/shop/?q={search_term_string}`,
          "query-input": "required name=search_term_string",
        },
      },
    ],
  };

  return (
    <html
      lang="fa"
      dir="rtl"
      className={`${vazirmatn.variable} ${chakra.variable} h-full antialiased`}
      suppressHydrationWarning
    >
      <head>
        {/* Google tag for the Tag Manager container, exactly as Tag Manager's "Install manually" gives it.
            GA4 and every other tag are configured inside Tag Manager, not here. */}
        {gtmId && (
          <>
            <script async src={`https://www.googletagmanager.com/gtm.js?id=${gtmId}`} />
            <script
              dangerouslySetInnerHTML={{
                __html: "window.dataLayer = window.dataLayer || [];function gtag(){dataLayer.push(arguments);}gtag('js', new Date());",
              }}
            />
          </>
        )}
        {/* Lets CSS hide scroll-reveal content only when JavaScript will reveal it. */}
        <script dangerouslySetInnerHTML={{ __html: "document.documentElement.classList.add('js')" }} />
        {/* Every product image and API answer comes from WordPress: open that connection early.
            Images use a plain connection, fetch() a CORS one, so both are warmed. */}
        <link rel="preconnect" href={apiOrigin()} />
        <link rel="preconnect" href={apiOrigin()} crossOrigin="anonymous" />
        <link rel="dns-prefetch" href={apiOrigin()} />
        {/* Served by public/seo.php on the host. */}
        <link rel="alternate" type="application/rss+xml" title={`بلاگ ${site.nameFa}`} href="/feed.xml" />
      </head>
      <body className="flex min-h-full flex-col font-sans">
        {/* Google Tag Manager (noscript): right after <body> opens. */}
        {gtmId && (
          <noscript>
            <iframe
              src={`https://www.googletagmanager.com/ns.html?id=${gtmId}`}
              height="0"
              width="0"
              style={{ display: "none", visibility: "hidden" }}
            />
          </noscript>
        )}
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
        <a
          href="#content"
          className="sr-only focus:not-sr-only focus:fixed focus:right-4 focus:top-4 focus:z-[70] focus:rounded-full focus:bg-fire focus:px-4 focus:py-2 focus:text-black"
        >
          رفتن به محتوا
        </a>
        <SiteHeader />
        <main id="content" className="flex-1">
          {children}
        </main>
        <SiteFooter />
        <MobileDock />
        <MotionRuntime />
        <AnalyticsRuntime />
        <div className="grain" aria-hidden />
      </body>
    </html>
  );
}
