"use client";

import { useEffect, useRef, useState } from "react";

import { TrackPageState } from "@/components/analytics";
import { Breadcrumbs } from "@/components/breadcrumbs";
import { FaqList } from "@/components/faq-list";
import { BoxIcon, CheckIcon, InstagramIcon, PhoneIcon, ShieldIcon, TruckIcon } from "@/components/icons";
import { LiveNotice } from "@/components/live-notice";
import { PageHeader } from "@/components/page-header";
import { PriceTag, StockBadge } from "@/components/price-tag";
import { ProductGallery } from "@/components/product-gallery";
import { ProductGrid } from "@/components/product-card";
import { SectionHeading } from "@/components/section-heading";
import { leaveItem, trackViewItem } from "@/lib/analytics";
import { formatNumber } from "@/lib/format";
import { sanitizeRichText } from "@/lib/html";
import { loadCategoryTree, loadProducts } from "@/lib/live";
import { sectionSlug } from "@/lib/path";
import { categoryTrail, relatedProducts } from "@/lib/products";
import { optionalContact, site } from "@/lib/site";
import { useLive } from "@/lib/use-live";
import { useLocationPath } from "@/lib/use-location-path";

function loadProductPage() {
  return Promise.all([loadProducts(), loadCategoryTree()] as const);
}

export function ProductLive() {
  const path = useLocationPath();
  const { data, error } = useLive(loadProductPage);
  const slug = path ? sectionSlug(path, "/product") : null;
  const product = data && slug ? (data[0].find((item) => item.slug === slug) ?? null) : null;
  const buyRef = useRef<HTMLDivElement>(null);
  const [showBar, setShowBar] = useState(false);

  useEffect(() => {
    if (!product) return;
    document.title = `${product.name} | ${site.nameFa}`;
  }, [product]);

  // view_item once per product; while the page is open, call and Instagram clicks carry this product.
  useEffect(() => {
    if (!product) return;
    trackViewItem(product);
    return () => leaveItem(product);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [product?.id]);

  useEffect(() => {
    const target = buyRef.current;
    if (!target) return;
    const io = new IntersectionObserver(([entry]) => {
      if (entry) setShowBar(!entry.isIntersecting && entry.boundingClientRect.top < 0);
    });
    io.observe(target);
    return () => io.disconnect();
  }, [product]);

  if (!path || !data) {
    if (error) return <LiveNotice status="error" />;
    return <LiveNotice status="loading" />;
  }

  if (!product) {
    return (
      <>
        <TrackPageState state="not_found" />
        <PageHeader
          eyebrow="۴۰۴"
          title="این محصول پیدا نشد"
          description="اگر تازه اضافه شده، صفحه را یک‌بار تازه کنید."
          image="/images/night-ride.jpg"
          compact
        />
      </>
    );
  }

  const [products, tree] = data;
  const related = relatedProducts(products, product);
  const primary = [...product.categories].reverse().find((category) => category.slug) ?? product.categories[0];
  const trail = primary ? categoryTrail(tree, primary.slug) : [];
  const description = sanitizeRichText(product.description);
  const images = product.gallery.length > 0 ? product.gallery : product.image ? [product.image] : [];
  const facts = [
    product.sku ? ["کد محصول", product.sku] : null,
    product.warranty ? ["گارانتی", product.warranty] : null,
    product.shippingStatus ? ["ارسال", product.shippingStatus] : null,
    product.stockQuantity != null ? ["موجودی", `${formatNumber(product.stockQuantity)} عدد`] : null,
  ].filter((item): item is [string, string] => item != null);

  return (
    <>
      <section className="relative overflow-hidden pt-28 sm:pt-32">
        <div className="grid-bg pointer-events-none absolute inset-x-0 top-0 h-[40rem] opacity-60" />
        <div className="pointer-events-none absolute -left-40 top-20 h-[30rem] w-[30rem] rounded-full bg-fire/15 blur-[140px]" />

        <div className="relative mx-auto max-w-7xl px-5">
          <div className="fade-up">
            <Breadcrumbs
              items={[
                { href: "/", label: "خانه" },
                { href: "/shop/", label: "فروشگاه" },
                ...trail.map((item) => ({ href: `/shop/${item.slug}/`, label: item.name })),
                { label: product.name },
              ]}
            />
          </div>

          <div className="mt-8 grid gap-10 lg:grid-cols-12 lg:gap-14">
            <div className="fade-up lg:sticky lg:top-28 lg:col-span-6 lg:self-start" style={{ "--d": "100ms" } as React.CSSProperties}>
              <ProductGallery product={product} images={images} />
            </div>

            <div className="lg:col-span-6">
              <div className="fade-up flex flex-wrap items-center gap-3" style={{ "--d": "150ms" } as React.CSSProperties}>
                {product.brand ? <span className="hud text-[11px] text-fire">{product.brand}</span> : null}
                <StockBadge status={product.stockStatus} />
              </div>
              <h1
                className="fade-up mt-4 text-3xl font-black leading-[1.35] sm:text-4xl lg:text-5xl"
                style={{ "--d": "200ms" } as React.CSSProperties}
              >
                {product.name}
              </h1>
              {product.model ? (
                <p className="fade-up mt-3 font-tech text-sm tracking-widest text-dim" style={{ "--d": "250ms" } as React.CSSProperties}>
                  MODEL · {product.model}
                </p>
              ) : null}
              {product.shortDescription ? (
                <p className="fade-up mt-6 text-sm leading-8 text-mute sm:text-base" style={{ "--d": "300ms" } as React.CSSProperties}>
                  {product.shortDescription}
                </p>
              ) : null}

              {product.features.length > 0 ? (
                <ul className="fade-up mt-6 space-y-2.5" style={{ "--d": "350ms" } as React.CSSProperties}>
                  {product.features.slice(0, 4).map((feature) => (
                    <li key={feature} className="flex items-start gap-3 text-sm leading-7">
                      <span className="mt-1 flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-fire/15 text-fire">
                        <CheckIcon size={12} strokeWidth={2.5} />
                      </span>
                      {feature}
                    </li>
                  ))}
                </ul>
              ) : null}

              <div
                ref={buyRef}
                data-ga-area="product_buy_box"
                className="fade-up spot surface mt-8 rounded-[1.75rem] p-6"
                style={{ "--d": "400ms" } as React.CSSProperties}
              >
                <PriceTag price={product.price} regularPrice={product.regularPrice} size="lg" />
                <div className="mt-6 grid gap-2.5 sm:grid-cols-2">
                  <a href={`tel:${site.phoneTel}`} className="btn btn-fire">
                    <PhoneIcon size={18} />
                    سفارش تلفنی
                  </a>
                  <a href={optionalContact.instagram} target="_blank" rel="noreferrer" className="btn btn-ghost">
                    <InstagramIcon size={18} />
                    سفارش در دایرکت
                  </a>
                </div>
                <p className="mt-4 text-center text-xs text-white/45">{site.phoneDisplay} · پاسخ‌گویی و مشاوره قبل از خرید</p>
                {facts.length > 0 ? (
                  <dl className="mt-6 divide-y divide-white/5 border-t border-white/5 text-sm">
                    {facts.map(([label, value]) => (
                      <div key={label} className="flex justify-between gap-4 py-3">
                        <dt className="text-white/45">{label}</dt>
                        <dd className="text-end">{value}</dd>
                      </div>
                    ))}
                  </dl>
                ) : null}
              </div>

              <ul className="fade-up mt-4 grid grid-cols-3 gap-2 text-center text-[11px] text-white/60 sm:text-xs" style={{ "--d": "450ms" } as React.CSSProperties}>
                {[
                  { icon: ShieldIcon, label: "ضمانت اصالت" },
                  { icon: TruckIcon, label: "ارسال به سراسر ایران" },
                  { icon: BoxIcon, label: "بسته‌بندی امن" },
                ].map(({ icon: Icon, label }) => (
                  <li key={label} className="surface flex flex-col items-center gap-2 rounded-2xl px-2 py-4">
                    <Icon size={20} className="text-fire" />
                    {label}
                  </li>
                ))}
              </ul>

              {product.note ? (
                <p className="mt-4 rounded-2xl border border-fire/25 bg-fire/[0.06] px-5 py-4 text-sm leading-7 text-white/80">
                  {product.note}
                </p>
              ) : null}
            </div>
          </div>
        </div>
      </section>

      <div className="mx-auto max-w-7xl space-y-20 px-5 py-20 sm:py-28">
        {description || product.features.length > 4 ? (
          <section className="grid gap-10 lg:grid-cols-[1fr_2fr] lg:gap-16">
            <SectionHeading eyebrow="Overview" title="توضیح محصول" />
            <div data-reveal>
              {description ? (
                <div className="rich-text text-sm leading-8 sm:text-base sm:leading-9" dangerouslySetInnerHTML={{ __html: description }} />
              ) : null}
              {product.features.length > 4 ? (
                <ul className="mt-8 grid gap-3 sm:grid-cols-2">
                  {product.features.map((feature) => (
                    <li key={feature} className="surface flex items-start gap-3 rounded-2xl px-4 py-3.5 text-sm leading-7">
                      <CheckIcon size={16} className="mt-1.5 shrink-0 text-fire" />
                      {feature}
                    </li>
                  ))}
                </ul>
              ) : null}
            </div>
          </section>
        ) : null}

        {product.specs.length > 0 ? (
          <section className="grid gap-10 lg:grid-cols-[1fr_2fr] lg:gap-16">
            <SectionHeading eyebrow="Specs" title="مشخصات فنی" />
            <dl data-reveal className="surface overflow-hidden rounded-[1.75rem]">
              {product.specs.map((spec, index) => (
                <div
                  key={`${spec.label}-${spec.value}`}
                  className={`grid gap-1 px-6 py-4 text-sm sm:grid-cols-3 ${index % 2 === 0 ? "bg-white/[0.02]" : ""}`}
                >
                  <dt className="text-white/45">{spec.label}</dt>
                  <dd className="sm:col-span-2">{spec.value}</dd>
                </div>
              ))}
            </dl>
          </section>
        ) : null}

        {product.boxContents.length > 0 || product.warranty ? (
          <section className="grid gap-10 lg:grid-cols-[1fr_2fr] lg:gap-16">
            <SectionHeading eyebrow="In the box" title="داخل جعبه و گارانتی" />
            <div data-reveal className="space-y-4">
              {product.boxContents.length > 0 ? (
                <ul className="grid gap-2 sm:grid-cols-2">
                  {product.boxContents.map((item) => (
                    <li key={item} className="surface flex items-center gap-3 rounded-2xl px-4 py-3.5 text-sm">
                      <BoxIcon size={18} className="text-fire" />
                      {item}
                    </li>
                  ))}
                </ul>
              ) : null}
              {product.warranty ? (
                <p className="flex items-start gap-3 rounded-2xl border border-fire/25 bg-fire/[0.05] px-5 py-4 text-sm leading-8">
                  <ShieldIcon size={20} className="mt-1.5 shrink-0 text-fire" />
                  {product.warranty}
                </p>
              ) : null}
            </div>
          </section>
        ) : null}

        {product.faqs.length > 0 ? (
          <section className="grid gap-10 lg:grid-cols-[1fr_2fr] lg:gap-16">
            <SectionHeading eyebrow="FAQ" title="سوالات متداول" />
            <FaqList items={product.faqs} idPrefix={`product-${product.slug}`} />
          </section>
        ) : null}

        {related.length > 0 ? (
          <section>
            <SectionHeading
              eyebrow="Related"
              title={
                <>
                  شاید این‌ها هم <span className="fire-text">به کارت بیاد</span>
                </>
              }
              href={primary ? `/shop/${primary.slug}/` : undefined}
              linkLabel={primary ? `دسته ${primary.name}` : undefined}
            />
            <ProductGrid products={related} columns={4} list={{ id: "related_products", name: "Related products" }} />
          </section>
        ) : null}
      </div>

      <div
        className={`glass fixed inset-x-3 bottom-24 z-30 flex items-center gap-3 rounded-2xl p-2.5 ps-4 shadow-2xl transition-all duration-500 md:bottom-6 md:left-auto md:right-6 md:w-[26rem] ${
          showBar ? "translate-y-0 opacity-100" : "pointer-events-none translate-y-6 opacity-0"
        }`}
        aria-hidden={!showBar}
        data-ga-area="product_sticky_bar"
      >
        <div className="min-w-0 flex-1">
          <p className="truncate text-xs text-white/60">{product.name}</p>
          {product.price != null ? (
            <p className="text-sm font-black">
              {formatNumber(product.price)} <span className="text-[10px] font-normal text-white/50">{site.currency}</span>
            </p>
          ) : null}
        </div>
        <a href={`tel:${site.phoneTel}`} className="btn btn-fire px-5 py-2.5 text-sm" tabIndex={showBar ? 0 : -1}>
          <PhoneIcon size={16} />
          سفارش
        </a>
      </div>
    </>
  );
}
