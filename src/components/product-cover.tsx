import type { Product } from "@/lib/types";

/** Stand-in artwork for a product without a photo. */
export function ProductCover({ product, className = "" }: { product: Product; className?: string }) {
  return (
    <div className={`relative overflow-hidden bg-steel text-white ${className}`}>
      <div className="grid-bg absolute inset-0" />
      <div className="absolute left-1/2 top-1/2 h-[70%] w-[70%] -translate-x-1/2 -translate-y-1/2 rounded-full border border-fire/30 shadow-[0_0_60px_-10px_rgba(255,107,0,0.5)]" />
      <div className="relative flex h-full flex-col justify-between p-5">
        <p className="hud text-[10px] text-white/50">{product.brand}</p>
        <div>
          <p className="font-tech text-3xl font-bold italic tracking-tight">{product.model}</p>
          <p className="mt-2 max-w-[16rem] text-sm leading-6 text-white/60">{product.categories[0]?.name}</p>
        </div>
      </div>
    </div>
  );
}
