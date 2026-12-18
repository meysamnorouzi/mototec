"use client";

import { Suspense } from "react";

import { TrackPageState } from "@/components/analytics";
import { LiveNotice } from "@/components/live-notice";
import { PageHeader } from "@/components/page-header";
import { ProductGrid } from "@/components/product-card";
import { ShopBrowser, ShopCatalog } from "@/components/shop-browser";
import { formatNumber } from "@/lib/format";
import { loadCategoryTree, loadProducts } from "@/lib/live";
import { sectionSlug } from "@/lib/path";
import { categoryTrail, findCategory, productsInCategory } from "@/lib/products";
import { categoryImage } from "@/lib/seo";
import { orderedStorefrontCategories } from "@/lib/storefront";
import type { Product } from "@/lib/types";
import { useLive } from "@/lib/use-live";
import { useLocationPath } from "@/lib/use-location-path";

function loadShop() {
  return Promise.all([loadProducts(), loadCategoryTree()] as const);
}

export function ShopLive() {
  const path = useLocationPath();
  const { data, error } = useLive(loadShop);

  if (error) return <LiveNotice status="error" />;
  if (!path || !data) return <LiveNotice status="loading" />;

  const [products, tree] = data;
  const slug = sectionSlug(path, "/shop");
  if (slug) return <CategoryView slug={slug} products={products} tree={tree} />;

  const categories = orderedStorefrontCategories(tree);
  const cards = products.map(toCard);

  return (
    <>
      <PageHeader
        eyebrow="Shop · فروشگاه"
        title="گجت‌های موتوتک"
        description="بلوتوث و اینترکام کلاه، دستکش گرمایشی، دوربین و هر چیزی که موتورسواری را یک قدم جلوتر می‌برد."
        image="/images/night-ride.jpg"
        compact
      />
      <Suspense fallback={<ShopCatalog categories={categories} products={cards} />}>
        <ShopBrowser categories={categories} products={cards} />
      </Suspense>
    </>
  );
}

function CategoryView({
  slug,
  products,
  tree,
}: {
  slug: string;
  products: Product[];
  tree: Awaited<ReturnType<typeof loadCategoryTree>>;
}) {
  const category = findCategory(tree, slug);
  if (!category) {
    return (
      <>
        <TrackPageState state="not_found" />
        <PageHeader
          eyebrow="فروشگاه"
          title="این دسته پیدا نشد"
          description="اگر تازه ساخته شده، صفحه را یک‌بار تازه کنید."
          image="/images/night-ride.jpg"
          compact
        />
      </>
    );
  }

  const trail = categoryTrail(tree, slug);
  const items = productsInCategory(products, tree, slug);

  return (
    <>
      <PageHeader
        eyebrow={`${formatNumber(items.length)} محصول`}
        title={category.name}
        description={category.description}
        image={categoryImage(slug)}
        imageAlt={category.name}
        compact
        crumbs={[
          { href: "/", label: "خانه" },
          { href: "/shop/", label: "فروشگاه" },
          ...trail.map((item, index) => ({
            href: index === trail.length - 1 ? undefined : `/shop/${item.slug}/`,
            label: item.name,
          })),
        ]}
      >
        {category.children.length > 0 ? (
          <ul className="flex flex-wrap gap-2">
            {category.children.map((child) => (
              <li key={child.id}>
                <a href={`/shop/${child.slug}/`} className="chip glass">
                  {child.name}
                </a>
              </li>
            ))}
          </ul>
        ) : null}
      </PageHeader>
      <div className="mx-auto max-w-7xl px-5 py-12 sm:py-16">
        <ProductGrid products={items} columns={4} list={{ id: `category_${slug}`, name: `Category: ${category.name}` }} />
      </div>
    </>
  );
}

function toCard(product: Product): Product {
  return {
    ...product,
    description: "",
    gallery: [],
    specs: [],
    features: [],
    boxContents: [],
    faqs: [],
    note: "",
  };
}
