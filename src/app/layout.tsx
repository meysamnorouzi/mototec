import type { Metadata, Viewport } from "next";
import { Chakra_Petch, Vazirmatn } from "next/font/google";

import { MobileDock } from "@/components/mobile-dock";
import { MotionRuntime } from "@/components/motion-runtime";
import { SiteFooter } from "@/components/site-footer";
import { SiteHeader } from "@/components/site-header";
import { optionalContact, site } from "@/lib/site";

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
    default: `${site.nameFa} | ${site.headline}`,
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
  alternates: { canonical: "/" },
  openGraph: {
    title: site.headline,
    description: site.description,
    url: "/",
    siteName: site.nameFa,
    locale: "fa_IR",
    type: "website",
    images: [{ url: "/images/night-ride.jpg", width: 1200, height: 675, alt: site.nameFa }],
  },
  twitter: {
    card: "summary_large_image",
    title: site.headline,
    description: site.description,
    images: ["/images/night-ride.jpg"],
  },
  formatDetection: { telephone: true, email: false, address: false },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  const jsonLd = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "Store",
        name: site.nameFa,
        alternateName: site.nameEn,
        url: site.url,
        image: `${site.url}/brand/logo.jpg`,
        logo: `${site.url}/icon.png`,
        description: site.description,
        slogan: site.slogan,
        telephone: site.phoneTel,
        currenciesAccepted: "IRR",
        areaServed: "IR",
        inLanguage: "fa",
        sameAs: [optionalContact.instagram],
      },
      {
        "@type": "WebSite",
        name: site.nameFa,
        url: site.url,
        inLanguage: "fa",
        potentialAction: {
          "@type": "SearchAction",
          target: `${site.url}/shop?q={search_term_string}`,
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
        {/* Lets CSS hide scroll-reveal content only when JavaScript will reveal it. */}
        <script dangerouslySetInnerHTML={{ __html: "document.documentElement.classList.add('js')" }} />
      </head>
      <body className="flex min-h-full flex-col font-sans">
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
        <div className="grain" aria-hidden />
      </body>
    </html>
  );
}
