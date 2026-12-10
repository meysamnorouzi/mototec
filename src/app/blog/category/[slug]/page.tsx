import { BlogCategoryLive } from "@/components/blog-category-live";
import { shellMeta } from "@/lib/seo";

export const metadata = shellMeta;

export function generateStaticParams() {
  return [{ slug: "_" }];
}

export default function BlogCategoryPage() {
  return <BlogCategoryLive />;
}