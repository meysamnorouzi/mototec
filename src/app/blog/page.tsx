import { BlogLive } from "@/components/blog-live";
import { pageMeta } from "@/lib/seo";

export const metadata = pageMeta({
  title: "راهنمای خرید و آموزش تجهیزات موتورسواری",
  description:
    "راهنمای خرید، مقایسه و آموزش استفاده از اینترکام کلاه کاسکت، دوربین ثبت وقایع و تجهیزات سفر با موتورسیکلت در بلاگ موتوتک.",
  path: "/blog",
  image: "/images/helmet-ride.jpg",
});

export default function BlogPage() {
  return <BlogLive />;
}
