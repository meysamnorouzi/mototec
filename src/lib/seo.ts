import type { Metadata } from "next";

import { site } from "@/lib/site";

const shareImage = {
  url: "/images/night-ride.jpg",
  width: 1280,
  height: 720,
  alt: "موتوتک، تجهیزات خودرو و موتورسیکلت",
};

/** Site-wide share card. Pages that set their own openGraph replace it whole, so they spread this in. */
export const homeOpenGraph = {
  title: site.homeTitle,
  description: site.description,
  siteName: site.nameFa,
  locale: "fa_IR",
  type: "website",
  images: [shareImage],
} satisfies NonNullable<Metadata["openGraph"]>;

export function pageMeta({
  title,
  description,
  path,
  image = shareImage.url,
  noindex = false,
}: {
  title: string;
  description: string;
  path: string;
  image?: string;
  /** For helper pages that have no content of their own; links on them are still followed. */
  noindex?: boolean;
}): Metadata {
  return {
    title,
    description,
    ...(noindex ? { robots: { index: false, follow: true } } : {}),
    alternates: { canonical: path },
    openGraph: {
      title,
      description,
      url: path,
      locale: "fa_IR",
      type: "website",
      siteName: site.nameFa,
      images: [{ url: image, width: shareImage.width, height: shareImage.height, alt: title }],
    },
    twitter: {
      card: "summary_large_image",
      title,
      description,
      images: [image],
    },
  };
}

export const categoryImages: Record<string, string> = {
  dashcam: "/images/dashcam-road.jpg",
  "helmet-bluetooth": "/images/helmet-intercom.jpg",
  "helmet-gear": "/images/helmet-ride.jpg",
  "bluetooth-intercom": "/images/helmet-intercom.jpg",
  "camera-intercom": "/images/helmet-camera.jpg",
  "smart-motorcycle": "/images/helmet-ride.jpg",
  "phone-power": "/images/night-ride.jpg",
  security: "/images/night-ride.jpg",
  "travel-gear": "/images/night-ride.jpg",
  tpms: "/images/night-ride.jpg",
  "camera-mounts": "/images/helmet-camera.jpg",
  lighting: "/images/night-ride.jpg",
  "rider-comms": "/images/helmet-intercom.jpg",
  "phone-holders": "/images/night-ride.jpg",
  "usb-chargers": "/images/night-ride.jpg",
  "disc-locks": "/images/night-ride.jpg",
  compressors: "/images/night-ride.jpg",
  "travel-accessories": "/images/helmet-ride.jpg",
};

export function categoryImage(slug: string) {
  return categoryImages[slug] ?? "/images/night-ride.jpg";
}

/**
 * Metadata for the `_` shells that serve every post, product and category address.
 * On cPanel, public/seo.php writes the real title, description, canonical, Open Graph
 * and JSON-LD into this HTML. The shell must not render its own description, canonical
 * or share tags: React would add them back during hydration next to the real ones.
 */
export const shellMeta: Metadata = {
  title: { absolute: site.nameFa },
  description: null,
  alternates: null,
  openGraph: null,
  twitter: null,
};

/**
 * Private pages that only the owner knows the address of: never indexed, followed, cached
 * or shared. No canonical or share tags, so the address appears nowhere but in the page itself.
 */
export function hiddenMeta(title: string): Metadata {
  return {
    title: { absolute: `${title} | ${site.nameFa}` },
    description: null,
    robots: {
      index: false,
      follow: false,
      nocache: true,
      googleBot: { index: false, follow: false, noimageindex: true },
    },
    alternates: null,
    openGraph: null,
    twitter: null,
    referrer: "same-origin",
  };
}
