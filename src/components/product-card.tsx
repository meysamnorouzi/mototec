import { TrackItemList } from "@/components/analytics";
import { ArrowUpLeftIcon } from "@/components/icons";
import { PriceTag, StockBadge } from "@/components/price-tag";
import { ProductCover } from "@/components/product-cover";
import { gaItem, type ItemList } from "@/lib/analytics";
import type { Product } from "@/lib/types";

/** `list` names the list the card sits in, so GA can report which list sold the click (select_item). */
export function ProductCard({ product, list, index }: { product: Product; list?: ItemList; index?: number }) {
  const onSale = product.price != null && product.regularPrice != null && product.regularPrice > product.price;

  return (
    <article
      data-tilt="6"
      className="spot group relative flex h-full flex-col overflow-hidden rounded-[1.75rem] bg-carbon shadow-[0_30px_60px_-40px_rgba(0,0,0,1)]"
    >
      <a
        href={`/product/${product.slug}/`}
        className="flex h-full flex-col"
        data-ga-item={list ? JSON.stringify(gaItem(product, { list, index })) : undefined}
      >
        <div className="relative aspect-[4/5] overflow-hidden bg-steel">
          {product.image ? (
            // Remote WordPress media hosts vary, so this stays a plain image.
            // eslint-disable-next-line @next/next/no-img-element
            <img
              src={product.image.src}
              srcSet={product.image.srcSet}
              sizes="(min-width: 1024px) 25vw, (min-width: 640px) 50vw, 100vw"
              width={product.image.width}
              height={product.image.height}
              alt={product.image.alt || product.name}
              loading="lazy"
              decoding="async"
              className="shot h-full w-full object-cover"
            />
          ) : (
            <ProductCover product={product} className="h-full" />
          )}
          <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-carbon via-carbon/10 to-transparent" />
          <div className="absolute inset-x-4 top-4 flex items-start justify-between">
            <StockBadge status={product.stockStatus} />
            {onSale ? <span className="hud rounded-full bg-fire px-2.5 py-1 text-[10px] text-black">Sale</span> : null}
          </div>
          <span className="absolute bottom-4 left-4 flex h-11 w-11 translate-y-3 items-center justify-center rounded-full bg-fire text-black opacity-0 shadow-[0_0_30px_rgba(255,107,0,0.6)] transition duration-500 group-hover:translate-y-0 group-hover:opacity-100">
            <ArrowUpLeftIcon size={18} />
          </span>
          {product.brand ? <p className="hud absolute bottom-4 right-4 text-[10px] text-white/70">{product.brand}</p> : null}
        </div>
        <div className="flex flex-1 flex-col gap-2 p-5">
          {product.model ? <p className="font-tech text-[11px] tracking-[0.18em] text-dim">{product.model}</p> : null}
          <h3 className="line-clamp-2 text-base font-bold leading-7 transition group-hover:text-ember sm:text-lg">
            {product.name}
          </h3>
          <div className="mt-auto pt-3">
            <PriceTag price={product.price} regularPrice={product.regularPrice} />
          </div>
        </div>
      </a>
    </article>
  );
}

export function ProductGrid({
  products,
  columns = 3,
  list,
}: {
  products: Product[];
  columns?: 3 | 4;
  /** When given, GA gets view_item_list for this grid and select_item for clicks on it. */
  list?: ItemList;
}) {
  if (products.length === 0) {
    return (
      <div className="surface rounded-[1.75rem] px-6 py-20 text-center">
        <p className="text-lg font-bold">محصولی در این بخش نیست</p>
        <p className="mt-2 text-sm text-mute">با اضافه شدن کالا در وردپرس، همین‌جا نمایش داده می‌شود.</p>
      </div>
    );
  }

  return (
    <>
      {list ? <TrackItemList list={list} products={products} /> : null}
      <ul className={`grid gap-4 sm:gap-5 ${columns === 4 ? "grid-cols-2 lg:grid-cols-4" : "grid-cols-2 xl:grid-cols-3"}`}>
        {products.map((product, index) => (
          <li key={product.id} data-reveal style={{ "--d": `${(index % 4) * 90}ms` } as React.CSSProperties}>
            <ProductCard product={product} list={list} index={index} />
          </li>
        ))}
      </ul>
    </>
  );
}
