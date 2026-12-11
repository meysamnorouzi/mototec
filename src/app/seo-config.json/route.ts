import { optionalContact, site } from "@/lib/site";
import { apiOrigin } from "@/lib/wp";

export const dynamic = "force-static";

/** Read by public/seo.php on the host, so the PHP uses the same settings as the build. */
export function GET() {
  return Response.json({
    siteUrl: site.url.replace(/\/+$/, ""),
    siteName: site.nameFa,
    siteNameEn: site.nameEn,
    description: site.description,
    phone: site.phoneTel,
    instagram: optionalContact.instagram,
    apiOrigin: apiOrigin(),
    currency: site.currency,
    logo: "/icon.png",
    defaultImage: "/images/night-ride.jpg",
  });
}
