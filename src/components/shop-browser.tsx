"use client";

import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useEffect, useMemo, type FormEvent } from "react";

import { ChevronIcon, SearchIcon } from "@/components/icons";
import { ProductGrid } from "@/components/product-card";
import { browseProducts } from "@/lib/browse";
import { trackSearch } from "@/lib/analytics";
import { formatNumber } from "@/lib/format";
import type { Category, Product } from "@/lib/types";

const sorts = [
  { id: "new", label: "جدیدترین" },
  { id: "price-asc", label: "ارزان‌ترین" },
  { id: "price-desc", label: "گران‌ترین" },
  { id: "name", label: "نام" },
] as const;

type ShopSort = (typeof sorts)[number]["id"];

export function ShopBrowser({ categories, products }: { categories: Category[]; products: Product[] }) {
  const params = useSearchParams();
  const requested = params.get("sort");
  const sort: ShopSort = sorts.some((item) => item.id === requested) ? (requested as ShopSort) : "new";
  const page = Number(params.get("page") || "1");

  return (
    <ShopCatalog
      categories={categories}
      products={products}
      q={params.get("q")?.trim() ?? ""}
      sort={sort}
      page={Number.isFinite(page) ? page : 1}
    />
  );
}

export function ShopCatalog({
  categories,
  products,
  q = "",
  sort = "new",
  page = 1,
}: {
  categories: Category[];
  products: Product[];
  q?: string;
  sort?: ShopSort;
  page?: number;
}) {
  const router = useRouter();
  const list = useMemo(() => browseProducts(products, { search: q, sort, page }), [products, q, sort, page]);
  const chips = categories.flatMap((category) => [category, ...category.children]);

  // GA4 already logs view_search_results from the ?q= address; this adds how many products matched,
  // so searches that found nothing (products people want but the shop lacks) can be listed.
  useEffect(() => {
    if (q) trackSearch(q, list.total);
  }, [q, list.total]);

  function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const data = new FormData(event.currentTarget);
    router.push(shopHref({ q: String(data.get("q") || "").trim(), sort }));
  }

  return (
    <div className="mx-auto max-w-7xl px-5 py-12 sm:py-16">
      <div className="glass sticky top-20 z-30 -mx-2 rounded-[1.75rem] p-2 shadow-[0_20px_50px_-25px_rgba(0,0,0,0.9)] sm:top-24">
        <div className="flex flex-col gap-2 lg:flex-row lg:items-center">
          <form key={q} action="/shop" onSubmit={onSubmit} className="relative flex flex-1 items-center" role="search">
            <label className="sr-only" htmlFor="q">
              جستجو
            </label>
            <SearchIcon size={18} className="pointer-events-none absolute right-4 text-white/40" />
            <input
              id="q"
              name="q"
              defaultValue={q}
              placeholder="جستجو در نام، برند یا مدل…"
              className="w-full rounded-full border border-white/5 bg-white/[0.03] py-3.5 pe-28 ps-11 text-sm outline-none transition placeholder:text-white/35 focus:border-fire/60 focus:bg-white/[0.05]"
            />
            <button type="submit" className="btn btn-fire absolute left-1.5 px-5 py-2 text-xs">
              جستجو
            </button>
          </form>
          <nav aria-label="مرتب‌سازی" className="flex gap-1 overflow-x-auto rounded-full bg-white/[0.03] p-1 [scrollbar-width:none]">
            {sorts.map((item) => (
              <Link
                key={item.id}
                href={shopHref({ q, sort: item.id })}
                scroll={false}
                aria-current={item.id === sort ? "true" : undefined}
                className={`shrink-0 rounded-full px-4 py-2.5 text-xs transition sm:text-sm ${
                  item.id === sort ? "bg-white text-black" : "text-white/60 hover:text-white"
                }`}
              >
                {item.label}
              </Link>
            ))}
          </nav>
        </div>
      </div>

      {chips.length > 0 ? (
        <ul className="mt-6 flex gap-2 overflow-x-auto pb-1 [scrollbar-width:none]">
          {chips.map((category) => (
            <li key={category.id}>
              <a href={`/shop/${category.slug}/`} className="chip">
                {category.name}
                {category.count > 0 ? <span className="font-tech text-[11px] text-white/35">{category.count}</span> : null}
              </a>
            </li>
          ))}
        </ul>
      ) : null}

      <div className="mt-10 flex items-center justify-between gap-4">
        <p className="text-sm text-mute">
          {q ? (
            <>
              نتیجهٔ «<span className="text-white">{q}</span>»:{" "}
            </>
          ) : null}
          <span className="font-bold text-white">{formatNumber(list.total)}</span> محصول
        </p>
        {q ? (
          <Link href={shopHref({ sort })} className="text-sm text-fire hover:underline">
            پاک کردن جستجو
          </Link>
        ) : null}
      </div>
      <div className="mt-6">
        <ProductGrid
          products={list.items}
          columns={4}
          list={q ? { id: "search_results", name: "Search results" } : { id: "shop", name: "Shop" }}
        />
      </div>
      <Pager page={list.page} totalPages={list.totalPages} q={q} sort={sort} />
    </div>
  );
}

function Pager({ page, totalPages, q, sort }: { page: number; totalPages: number; q: string; sort: string }) {
  if (totalPages <= 1) return null;
  const pages = Array.from({ length: totalPages }, (_, index) => index + 1);

  return (
    <nav className="mt-14 flex items-center justify-center gap-2 text-sm" aria-label="صفحه‌بندی">
      {page > 1 ? (
        <Link
          href={shopHref({ q, sort, page: page - 1 })}
          className="flex h-11 w-11 items-center justify-center rounded-full border border-white/10 hover:border-fire"
          aria-label="صفحه قبل"
        >
          <ChevronIcon dir="right" size={18} />
        </Link>
      ) : null}
      {pages.map((number) => (
        <Link
          key={number}
          href={shopHref({ q, sort, page: number })}
          aria-current={number === page ? "page" : undefined}
          className={`flex h-11 min-w-11 items-center justify-center rounded-full px-3 font-tech transition ${
            number === page ? "bg-fire text-black shadow-[0_0_24px_rgba(255,107,0,0.5)]" : "border border-white/10 hover:border-fire"
          }`}
        >
          {formatNumber(number)}
        </Link>
      ))}
      {page < totalPages ? (
        <Link
          href={shopHref({ q, sort, page: page + 1 })}
          className="flex h-11 w-11 items-center justify-center rounded-full border border-white/10 hover:border-fire"
          aria-label="صفحه بعد"
        >
          <ChevronIcon dir="left" size={18} />
        </Link>
      ) : null}
    </nav>
  );
}

function shopHref({ q, sort, page = 1 }: { q?: string; sort?: string; page?: number }) {
  const query = new URLSearchParams();
  if (q) query.set("q", q);
  if (sort && sort !== "new") query.set("sort", sort);
  if (page > 1) query.set("page", String(page));
  const value = query.toString();
  return value ? `/shop?${value}` : "/shop";
}
