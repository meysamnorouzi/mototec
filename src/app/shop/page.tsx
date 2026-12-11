import { ShopLive } from "@/components/shop-live";
import { pageMeta } from "@/lib/seo";

export const metadata = pageMeta({
  title: "خرید تجهیزات و گجت موتورسواری",
  description:
    "خرید اینترکام و بلوتوث کلاه کاسکت، دوربین ثبت وقایع و لوازم جانبی موتورسیکلت و خودرو با قیمت روز و ارسال به سراسر ایران.",
  path: "/shop",
  image: "/images/night-ride.jpg",
});

export default function ShopPage() {
  return <ShopLive />;
}
