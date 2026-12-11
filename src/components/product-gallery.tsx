"use client";

import { useState, type PointerEvent } from "react";

import { ChevronIcon } from "@/components/icons";
import { ProductCover } from "@/components/product-cover";
import type { GalleryImage, Product } from "@/lib/types";

export function ProductGallery({ product, images }: { product: Product; images: GalleryImage[] }) {
  const [active, setActive] = useState(0);
  const [zoom, setZoom] = useState<{ x: number; y: number } | null>(null);
  const count = images.length;

  const onMove = (event: PointerEvent<HTMLDivElement>) => {
    if (event.pointerType !== "mouse") return;
    const rect = event.currentTarget.getBoundingClientRect();
    setZoom({ x: ((event.clientX - rect.left) / rect.width) * 100, y: ((event.clientY - rect.top) / rect.height) * 100 });
  };

  return (
    <div className="space-y-3">
      <div
        className="group relative aspect-square cursor-zoom-in overflow-hidden rounded-[2rem] border border-white/10 bg-steel"
        onPointerMove={onMove}
        onPointerLeave={() => setZoom(null)}
      >
        <div className="pointer-events-none absolute inset-0 z-10 rounded-[2rem] shadow-[inset_0_0_80px_rgba(0,0,0,0.5)]" />
        {count > 0 ? (
          images.map((image, index) => (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              key={image.src}
              src={image.src}
              srcSet={image.srcSet}
              sizes="(min-width: 1024px) 50vw, 100vw"
              width={image.width}
              height={image.height}
              alt={image.alt || product.name}
              // The first photo is the product page's main image: load it first.
              fetchPriority={index === 0 ? "high" : undefined}
              decoding="async"
              className="absolute inset-0 h-full w-full object-cover transition-[opacity,transform] duration-700 ease-out"
              style={{
                opacity: index === active ? 1 : 0,
                transform: index === active && zoom ? "scale(1.8)" : index === active ? "scale(1)" : "scale(1.06)",
                transformOrigin: zoom ? `${zoom.x}% ${zoom.y}%` : "center",
              }}
              loading={index === 0 ? "eager" : "lazy"}
            />
          ))
        ) : (
          <ProductCover product={product} className="h-full" />
        )}

        {count > 1 ? (
          <>
            <button
              type="button"
              onClick={() => setActive((active - 1 + count) % count)}
              className="glass absolute right-4 top-1/2 z-20 flex h-11 w-11 -translate-y-1/2 items-center justify-center rounded-full opacity-0 transition group-hover:opacity-100 max-md:opacity-100"
              aria-label="تصویر قبلی"
            >
              <ChevronIcon dir="right" size={18} />
            </button>
            <button
              type="button"
              onClick={() => setActive((active + 1) % count)}
              className="glass absolute left-4 top-1/2 z-20 flex h-11 w-11 -translate-y-1/2 items-center justify-center rounded-full opacity-0 transition group-hover:opacity-100 max-md:opacity-100"
              aria-label="تصویر بعدی"
            >
              <ChevronIcon dir="left" size={18} />
            </button>
            <div className="absolute bottom-4 left-1/2 z-20 flex -translate-x-1/2 gap-1.5">
              {images.map((image, index) => (
                <span
                  key={image.src}
                  className={`h-1.5 rounded-full transition-all duration-500 ${index === active ? "w-6 bg-fire" : "w-1.5 bg-white/40"}`}
                />
              ))}
            </div>
          </>
        ) : null}
      </div>

      {count > 1 ? (
        <ul className="grid grid-cols-5 gap-2">
          {images.map((image, index) => (
            <li key={image.src}>
              <button
                type="button"
                onClick={() => setActive(index)}
                className={`aspect-square w-full overflow-hidden rounded-2xl border-2 transition duration-300 ${
                  index === active ? "border-fire shadow-[0_0_20px_rgba(255,107,0,0.4)]" : "border-transparent opacity-50 hover:opacity-100"
                }`}
                aria-label={`تصویر ${index + 1}`}
                aria-current={index === active ? "true" : undefined}
              >
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={image.src} srcSet={image.srcSet} sizes="96px" alt="" loading="lazy" decoding="async" className="h-full w-full object-cover" />
              </button>
            </li>
          ))}
        </ul>
      ) : null}
    </div>
  );
}
