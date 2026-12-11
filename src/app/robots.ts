import type { MetadataRoute } from "next";

import { site } from "@/lib/site";

export const dynamic = "force-static";

export default function robots(): MetadataRoute.Robots {
  const origin = site.url.replace(/\/+$/, "");
  return {
    rules: {
      userAgent: "*",
      allow: "/",
      // Internal files of the static build and the PHP router. /_next/ stays open:
      // Google needs the CSS and JavaScript to render the pages.
      disallow: ["/seo.php", "/seo-config.json", "/.seo-cache/", "/*/_/"],
    },
    sitemap: `${origin}/sitemap.xml`,
    host: origin,
  };
}
