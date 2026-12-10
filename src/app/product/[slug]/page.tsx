import { ProductLive } from "@/components/product-live";
import { shellMeta } from "@/lib/seo";

export const metadata = shellMeta;

export function generateStaticParams() {
  return [{ slug: "_" }];
}

export default function ProductPage() {
  return <ProductLive />;
}
