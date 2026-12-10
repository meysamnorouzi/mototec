import { ShopLive } from "@/components/shop-live";
import { shellMeta } from "@/lib/seo";

export const metadata = shellMeta;

export function generateStaticParams() {
  return [{ slug: "_" }];
}

export default function ShopCategoryPage() {
  return <ShopLive />;
}
