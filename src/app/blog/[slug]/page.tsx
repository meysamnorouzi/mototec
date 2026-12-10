import { BlogLive } from "@/components/blog-live";
import { shellMeta } from "@/lib/seo";

export const metadata = shellMeta;

export function generateStaticParams() {
  return [{ slug: "_" }];
}

export default function BlogPostPage() {
  return <BlogLive />;
}
