import { formatNumber } from "@/lib/format";
import { site } from "@/lib/site";

export function PriceTag({
  price,
  regularPrice,
  size = "md",
}: {
  price: number | null;
  regularPrice: number | null;
  size?: "md" | "lg";
}) {
  if (price == null) {
    return <p className="text-sm text-mute">برای اطلاع از قیمت تماس بگیرید</p>;
  }

  const onSale = regularPrice != null && regularPrice > price;
  const off = onSale ? Math.round(((regularPrice - price) / regularPrice) * 100) : 0;
  const amountClass = size === "lg" ? "text-3xl sm:text-4xl" : "text-lg";

  return (
    <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
      <p className={`font-black tracking-tight ${amountClass}`}>
        {formatNumber(price)}
        <span className="ms-1.5 text-xs font-medium text-mute">{site.currency}</span>
      </p>
      {onSale ? (
        <>
          <span className="text-sm text-dim line-through">{formatNumber(regularPrice)}</span>
          <span className="rounded-full bg-fire px-2 py-0.5 text-[11px] font-bold text-black">
            {formatNumber(off)}٪
          </span>
        </>
      ) : null}
    </div>
  );
}

const stockLabels = {
  instock: "موجود",
  outofstock: "ناموجود",
  onbackorder: "پیش‌سفارش",
} as const;

export function StockBadge({ status }: { status: keyof typeof stockLabels | "unknown" }) {
  if (status === "unknown") return null;
  const tone =
    status === "instock"
      ? "border-emerald-400/30 bg-emerald-400/10 text-emerald-300"
      : status === "outofstock"
        ? "border-white/10 bg-white/5 text-white/45"
        : "border-fire/40 bg-fire/10 text-ember";
  const dot = status === "instock" ? "bg-emerald-400" : status === "outofstock" ? "bg-white/30" : "bg-fire";

  return (
    <span className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-[11px] font-medium ${tone}`}>
      <span className={`h-1.5 w-1.5 rounded-full ${dot}`} />
      {stockLabels[status]}
    </span>
  );
}
