import type { MetadataRoute } from "next";

import { site } from "@/lib/site";

export const dynamic = "force-static";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: `${site.nameFa} | ${site.nameEn}`,
    short_name: site.nameFa,
    description: site.description,
    start_url: "/",
    scope: "/",
    display: "standalone",
    background_color: "#060607",
    theme_color: "#060607",
    lang: "fa",
    dir: "rtl",
    id: "/",
    categories: ["shopping"],
    icons: [
      { src: "/icon1.png", sizes: "192x192", type: "image/png", purpose: "any" },
      { src: "/icon.png", sizes: "512x512", type: "image/png", purpose: "any" },
      // Logo padded into the middle 80%, so Android's round/squircle masks never cut it.
      { src: "/icon-maskable.png", sizes: "512x512", type: "image/png", purpose: "maskable" },
    ],
  };
}
