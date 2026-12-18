"use client";

import { useRef } from "react";

import { TrackItemList } from "@/components/analytics";
import { ArrowUpLeftIcon, ChevronIcon } from "@/components/icons";
import { CardSkeletons } from "@/components/live-notice";
import { FeaturedPost, PostCard } from "@/components/post-card";
import { ProductCard, ProductGrid } from "@/components/product-card";
import { SectionHeading } from "@/components/section-heading";
import { formatNumber } from "@/lib/format";
import { loadCategoryTree, loadPosts, loadProducts } from "@/lib/live";
import { categoryImage } from "@/lib/seo";
import type { ItemList } from "@/lib/analytics";
import { featuredProducts, newestProducts, orderedStorefrontCategories } from "@/lib/storefront";
import type { Category } from "@/lib/types";
import { useLive } from "@/lib/use-live";
import { responsiveImage } from "@/lib/images";

const BEST_SELLERS: ItemList = { id: "home_best_sellers", name: "Home: best sellers" };
const NEW_ARRIVALS: ItemList = { id: "home_new_arrivals", name: "Home: new arrivals" };

/* ───────────── Categories bento ───────────── */

export function HomeCategories() {
  const { data, error } = useLive(loadCategoryTree);
  if (error) return null;
  const categories = data ? orderedStorefrontCategories(data) : null;
  if (categories && categories.length === 0) return null;

  return (
    <section className="relative mx-auto max-w-7xl px-5 py-20 sm:py-28">
      <SectionHeading
        index="01"
        eyebrow="Shop by gear"
        title={
          <>
            تجهیزات بر اساس <span className="fire-text">کاربرد</span>
          </>
        }
        description="از ارتباط در حرکت تا گرما در سرما؛ دسته‌ای را انتخاب کنید که مسیر امروزتان لازم دارد."
        href="/shop"
        linkLabel="همه محصولات"
      />
      {categories ? (
        <CategoryBento categories={categories} />
      ) : (
        <div className="grid gap-4 lg:grid-cols-3" aria-hidden>
          <div className="skeleton h-80 rounded-[1.75rem] lg:col-span-2 lg:row-span-2 lg:h-auto" />
          <div className="skeleton h-64 rounded-[1.75rem]" />
          <div className="skeleton h-64 rounded-[1.75rem]" />
        </div>
      )}
    </section>
  );
}

function CategoryBento({ categories }: { categories: Category[] }) {
  const count = categories.length;
  const big = count >= 3;
  // Stretch the last card so the final row never ends in a hole.
  const lgRemainder = (big ? count + 3 : count) % 3;
  const lgLast = lgRemainder === 1 ? "lg:col-span-3" : lgRemainder === 2 ? "lg:col-span-2" : "lg:col-span-1";
  const smLast = (big ? count - 1 : count) % 2 === 1 ? "sm:col-span-2" : "";

  return (
    <ul className="grid auto-rows-[15rem] gap-4 sm:grid-cols-2 lg:auto-rows-[17rem] lg:grid-cols-3">
      {categories.map((category, index) => {
        const first = big && index === 0;
        const last = index === count - 1 && !first;
        return (
          <li
            key={category.id}
            data-reveal="scale"
            style={{ "--d": `${index * 80}ms` } as React.CSSProperties}
            className={first ? "sm:col-span-2 sm:row-span-2 lg:col-span-2" : last ? `${smLast} ${lgLast}` : undefined}
          >
            <a
              href={`/shop/${category.slug}/`}
              data-tilt="4"
              className="spot group relative flex h-full flex-col overflow-hidden rounded-[1.75rem] bg-carbon"
            >
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                {...responsiveImage(categoryImage(category.slug))}
                sizes={first ? "(min-width: 640px) 66vw, 100vw" : "(min-width: 1024px) 33vw, (min-width: 640px) 50vw, 100vw"}
                alt=""
                loading="lazy"
                decoding="async"
                className="shot absolute inset-0 h-full w-full object-cover"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-void via-void/55 to-void/5" />
              <div className="absolute inset-0 bg-fire/0 mix-blend-overlay transition duration-700 group-hover:bg-fire/25" />

              <div className="relative flex items-start justify-between p-6">
                <span className="font-tech text-sm text-white/50">{String(index + 1).padStart(2, "0")}</span>
                <span className="flex h-11 w-11 items-center justify-center rounded-full border border-white/20 bg-white/5 backdrop-blur-md transition duration-500 group-hover:rotate-45 group-hover:border-fire group-hover:bg-fire group-hover:text-black">
                  <ArrowUpLeftIcon size={18} />
                </span>
              </div>

              <div className="pop relative mt-auto p-6">
                {category.count > 0 ? (
                  <p className="hud mb-2 text-[10px] text-fire">{formatNumber(category.count)} محصول</p>
                ) : null}
                <h3 className={`font-black leading-tight ${first ? "text-3xl sm:text-5xl" : "text-2xl"}`}>{category.name}</h3>
                {category.description ? (
                  <p className={`mt-3 line-clamp-2 max-w-md text-sm leading-7 text-white/65 ${first ? "" : "hidden sm:block"}`}>
                    {category.description}
                  </p>
                ) : null}
              </div>
            </a>
          </li>
        );
      })}
    </ul>
  );
}

/* ───────────── Featured rail ───────────── */

export function FeaturedRail() {
  const { data, error } = useLive(loadProducts);
  const railRef = useRef<HTMLUListElement>(null);
  if (error) return null;
  const items = data ? featuredProducts(data, 8) : null;
  if (items && items.length === 0) return null;

  const scroll = (direction: 1 | -1) => {
    const rail = railRef.current;
    if (!rail) return;
    // RTL: moving "forward" means scrolling toward negative x.
    rail.scrollBy({ left: -direction * rail.clientWidth * 0.8, behavior: "smooth" });
  };

  return (
    <section className="relative overflow-hidden py-20 sm:py-28">
      <div className="pointer-events-none absolute right-0 top-1/3 h-96 w-96 rounded-full bg-fire/10 blur-[140px]" />
      <div className="mx-auto max-w-7xl px-5">
        <div className="flex items-end justify-between gap-6">
          <SectionHeading
            index="02"
            eyebrow="Best sellers"
            title={
              <>
                پرفروش‌های <span className="fire-text">موتوتک</span>
              </>
            }
            description="گجت‌هایی که موتورسوارها بیشتر از همه انتخاب کرده‌اند."
            className="mb-0! sm:mb-0!"
          />
          <div className="hidden shrink-0 gap-2 sm:flex" data-reveal>
            <button
              type="button"
              onClick={() => scroll(-1)}
              className="flex h-12 w-12 items-center justify-center rounded-full border border-white/15 transition hover:border-fire hover:text-fire"
              aria-label="قبلی"
            >
              <ChevronIcon dir="right" size={20} />
            </button>
            <button
              type="button"
              onClick={() => scroll(1)}
              className="flex h-12 w-12 items-center justify-center rounded-full border border-white/15 bg-white/5 transition hover:border-fire hover:bg-fire hover:text-black"
              aria-label="بعدی"
            >
              <ChevronIcon dir="left" size={20} />
            </button>
          </div>
        </div>
      </div>

      <div className="mt-10 sm:mt-14">
        {items ? <TrackItemList list={BEST_SELLERS} products={items} /> : null}
        {items ? (
          <ul
            ref={railRef}
            className="flex snap-x snap-mandatory gap-4 overflow-x-auto scroll-smooth px-5 pb-6 [scrollbar-width:none] sm:gap-5 lg:px-[max(1.25rem,calc((100vw-80rem)/2+1.25rem))] [&::-webkit-scrollbar]:hidden"
          >
            {items.map((product, index) => (
              <li
                key={product.id}
                data-reveal="right"
                style={{ "--d": `${Math.min(index, 4) * 90}ms` } as React.CSSProperties}
                className="w-[72vw] shrink-0 snap-start sm:w-[19rem] lg:w-[21rem]"
              >
                <ProductCard product={product} list={BEST_SELLERS} index={index} />
              </li>
            ))}
          </ul>
        ) : (
          <div className="mx-auto max-w-7xl px-5">
            <CardSkeletons count={4} className="grid-cols-2" />
          </div>
        )}
      </div>
    </section>
  );
}

/* ───────────── Newest grid ───────────── */

export function NewestProducts() {
  const { data, error } = useLive(loadProducts);
  if (error) return null;
  // Skip what the best-seller rail already shows, so a small catalog doesn't repeat itself.
  const shown = data ? new Set(featuredProducts(data, 8).map((product) => product.id)) : null;
  const items = data && shown ? newestProducts(data.filter((product) => !shown.has(product.id)), 8) : null;
  if (items && items.length === 0) return null;

  return (
    <section className="mx-auto max-w-7xl px-5 py-20 sm:py-28">
      <SectionHeading
        index="05"
        eyebrow="New arrivals"
        title={
          <>
            تازه‌های <span className="fire-text">ویترین</span>
          </>
        }
        description="جدیدترین گجت‌هایی که به فروشگاه اضافه شده‌اند."
        href="/shop?sort=new"
        linkLabel="همه جدیدها"
      />
      {items ? <ProductGrid products={items} columns={4} list={NEW_ARRIVALS} /> : <CardSkeletons count={4} className="grid-cols-2" />}
    </section>
  );
}

/* ───────────── Guides ───────────── */

export function HomeGuides() {
  const { data, error } = useLive(loadPosts);
  if (error || !data || data.length === 0) return null;
  const [lead, ...rest] = data.slice(0, 3);

  return (
    <section className="mx-auto max-w-7xl px-5 py-20 sm:py-28">
      <SectionHeading
        index="07"
        eyebrow="Ride guides"
        title={
          <>
            قبل از خرید، <span className="fire-text">درست انتخاب کن</span>
          </>
        }
        description="راهنماها و نکته‌هایی که کمک می‌کنند گجت مناسب موتور و کلاه خودتان را پیدا کنید."
        href="/blog"
        linkLabel="همه نوشته‌ها"
      />
      {lead && rest.length === 0 ? (
        <div data-reveal>
          <FeaturedPost post={lead} />
        </div>
      ) : (
        <ul className="grid gap-5 lg:grid-cols-2">
          {lead ? (
            <li data-reveal className={rest.length > 1 ? "lg:row-span-2" : ""}>
              <PostCard post={lead} large />
            </li>
          ) : null}
          {rest.map((post, index) => (
            <li key={post.id} data-reveal style={{ "--d": `${(index + 1) * 110}ms` } as React.CSSProperties}>
              <PostCard post={post} />
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
