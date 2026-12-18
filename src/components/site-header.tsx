"use client";

import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";

import { ArrowIcon, CloseIcon, InstagramIcon, MenuIcon, PhoneIcon } from "@/components/icons";
import { loadCategoryTree, loadProducts, menuProducts } from "@/lib/live";
import { optionalContact, site } from "@/lib/site";
import { orderedStorefrontCategories } from "@/lib/storefront";
import type { Category } from "@/lib/types";

type MenuProduct = {
  id: number;
  slug: string;
  name: string;
  categorySlugs: string[];
};

const links = [
  { href: "/shop", label: "فروشگاه" },
  { href: "/blog", label: "بلاگ" },
  { href: "/about", label: "درباره ما" },
  { href: "/contact", label: "تماس با ما" },
];

export function Wordmark({ className = "" }: { className?: string }) {
  return (
    <span className={`font-tech text-xl font-bold italic leading-none tracking-tight ${className}`} dir="ltr">
      <span className="chrome-text">MOTO</span>
      <span className="fire-text">TEC</span>
    </span>
  );
}

export function SiteHeader() {
  const pathname = usePathname();
  const [categories, setCategories] = useState<Category[]>([]);
  const [products, setProducts] = useState<MenuProduct[]>([]);
  const [open, setOpen] = useState(false);
  const [shopOpen, setShopOpen] = useState(false);
  const [activeId, setActiveId] = useState<number | null>(null);
  const [scrolled, setScrolled] = useState(false);
  const [hidden, setHidden] = useState(false);

  useEffect(() => {
    let active = true;
    Promise.all([loadCategoryTree(), loadProducts()])
      .then(([tree, items]) => {
        if (!active) return;
        const ordered = orderedStorefrontCategories(tree);
        setCategories(ordered);
        setProducts(menuProducts(items));
        setActiveId((current) => current ?? ordered[0]?.id ?? null);
      })
      .catch(() => {});
    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    let last = window.scrollY;
    let queued = false;
    const onScroll = () => {
      if (queued) return;
      queued = true;
      requestAnimationFrame(() => {
        queued = false;
        const y = window.scrollY;
        setScrolled(y > 24);
        if (Math.abs(y - last) > 6) {
          setHidden(y > last && y > 240);
          last = y;
        }
      });
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    document.documentElement.style.overflow = open ? "hidden" : "";
    if (!open) return;
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") setOpen(false);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open]);

  const active = categories.find((category) => category.id === activeId) ?? categories[0];
  const isActive = (href: string) => pathname === href || pathname?.startsWith(`${href}/`);

  function productsIn(slug: string) {
    return products.filter((product) => product.categorySlugs.includes(slug));
  }

  return (
    <>
      <header
        className="site-header fixed inset-x-0 top-0 z-50 px-3 pt-3 md:px-5"
        data-hidden={hidden && !open && !shopOpen ? "true" : "false"}
      >
        <div
          className={`relative mx-auto flex max-w-7xl items-center gap-3 rounded-full px-3 py-2 transition-all duration-500 md:px-4 ${
            scrolled || open ? "glass shadow-[0_20px_60px_-20px_rgba(0,0,0,0.9)]" : "border border-transparent"
          }`}
        >
          <Link href="/" className="group flex shrink-0 items-center gap-2.5" aria-label="موتوتک، صفحه اصلی" onClick={() => setOpen(false)}>
            <span className="relative h-10 w-10 overflow-hidden rounded-full ring-1 ring-fire/40 transition duration-500 group-hover:shadow-[0_0_24px_rgba(255,107,0,0.7)] md:h-11 md:w-11">
              <Image src="/brand/logo-192.webp" alt="" fill sizes="44px" loading="eager" className="scale-[1.12] object-cover" />
            </span>
            <Wordmark className="hidden sm:inline" />
          </Link>

          <nav className="absolute inset-y-0 left-1/2 hidden -translate-x-1/2 items-center md:flex" aria-label="اصلی">
            <ul className="flex items-center gap-1 text-sm">
              {links.map((link) =>
                link.href === "/shop" ? (
                  <li
                    key={link.href}
                    className="relative"
                    onMouseEnter={() => setShopOpen(true)}
                    onMouseLeave={() => setShopOpen(false)}
                  >
                    <NavLink href={link.href} label={link.label} active={isActive(link.href)} expanded={shopOpen} />
                    {shopOpen && categories.length > 0 ? (
                      <div className="absolute left-1/2 top-full w-[44rem] -translate-x-1/2 pt-4">
                        <div className="menu-in glass overflow-hidden rounded-3xl shadow-[0_40px_80px_-20px_rgba(0,0,0,0.9)]">
                          <div className="grid grid-cols-[15rem_1fr]">
                            <ul className="border-e border-white/5 bg-white/[0.02] p-3">
                              {categories.map((category) => (
                                <li key={category.id} onMouseEnter={() => setActiveId(category.id)}>
                                  <a
                                    href={`/shop/${category.slug}/`}
                                    className={`flex items-center justify-between rounded-2xl px-4 py-3 transition ${
                                      active?.id === category.id ? "bg-fire text-black" : "text-white/75 hover:bg-white/5"
                                    }`}
                                  >
                                    {category.name}
                                    <ArrowIcon size={14} className={active?.id === category.id ? "" : "opacity-0"} />
                                  </a>
                                </li>
                              ))}
                              <li className="mt-2 border-t border-white/5 pt-2">
                                <Link href="/shop" className="block rounded-2xl px-4 py-3 text-fire hover:bg-white/5">
                                  همه محصولات
                                </Link>
                              </li>
                            </ul>
                            <div className="max-h-[26rem] overflow-y-auto p-5">
                              {active ? <ShopFlyout key={active.id} category={active} productsIn={productsIn} /> : null}
                            </div>
                          </div>
                        </div>
                      </div>
                    ) : null}
                  </li>
                ) : (
                  <li key={link.href}>
                    <NavLink href={link.href} label={link.label} active={isActive(link.href)} />
                  </li>
                ),
              )}
            </ul>
          </nav>

          <div className="ms-auto flex items-center gap-2">
            <a
              href={optionalContact.instagram}
              target="_blank"
              rel="noreferrer"
              aria-label="اینستاگرام موتوتک"
              className="hidden h-10 w-10 items-center justify-center rounded-full border border-white/10 text-white/80 transition hover:border-fire hover:text-fire sm:flex"
            >
              <InstagramIcon size={18} />
            </a>
            <a href={`tel:${site.phoneTel}`} className="btn btn-fire hidden px-4 py-2.5 text-sm md:inline-flex">
              <PhoneIcon size={16} />
              {site.phoneDisplay}
            </a>
            <button
              type="button"
              className="flex h-10 w-10 items-center justify-center rounded-full border border-white/15 bg-white/5 md:hidden"
              aria-expanded={open}
              aria-controls="mobile-nav"
              aria-label={open ? "بستن منو" : "باز کردن منو"}
              onClick={() => setOpen((value) => !value)}
            >
              {open ? <CloseIcon size={20} /> : <MenuIcon size={20} />}
            </button>
          </div>

          <span className="pointer-events-none absolute inset-x-6 -bottom-px h-px overflow-hidden" aria-hidden>
            <span className="scroll-progress block h-full w-full bg-gradient-to-l from-gold via-fire to-blaze" />
          </span>
        </div>
      </header>

      {open ? (
        <div id="mobile-nav" className="overlay-in fixed inset-0 z-40 overflow-y-auto bg-void/95 backdrop-blur-xl md:hidden">
          <div className="grid-bg pointer-events-none absolute inset-0" />
          <div className="pointer-events-none absolute -left-20 top-20 h-72 w-72 rounded-full bg-fire/20 blur-[100px]" />
          <nav className="relative flex min-h-full flex-col px-6 pb-32 pt-28" aria-label="موبایل" data-ga-area="mobile_menu">
            <ul className="stagger space-y-1">
              {[{ href: "/", label: "خانه" }, ...links].map((link, index) => (
                <li key={link.href}>
                  <Link
                    href={link.href}
                    onClick={() => setOpen(false)}
                    className={`flex items-baseline gap-4 py-3 text-4xl font-black ${isActive(link.href) && link.href !== "/" ? "text-fire" : "text-white"}`}
                  >
                    <span className="font-tech text-xs font-medium text-white/30">0{index + 1}</span>
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>

            {categories.length > 0 ? (
              <div className="fade-up mt-10" style={{ "--d": "400ms" } as React.CSSProperties}>
                <p className="hud text-[10px] text-white/40">دسته‌بندی‌ها</p>
                <ul className="mt-4 flex flex-wrap gap-2">
                  {categories.map((category) => (
                    <li key={category.id}>
                      <a href={`/shop/${category.slug}/`} onClick={() => setOpen(false)} className="chip">
                        {category.name}
                      </a>
                    </li>
                  ))}
                </ul>
              </div>
            ) : null}

            <div className="fade-up mt-auto flex flex-col gap-3 pt-12" style={{ "--d": "500ms" } as React.CSSProperties}>
              <a href={`tel:${site.phoneTel}`} className="btn btn-fire">
                <PhoneIcon size={18} />
                {site.phoneDisplay}
              </a>
              <a href={optionalContact.instagram} target="_blank" rel="noreferrer" className="btn btn-ghost">
                <InstagramIcon size={18} />
                <span dir="ltr">@{site.instagramHandle}</span>
              </a>
            </div>
          </nav>
        </div>
      ) : null}
    </>
  );
}

function NavLink({ href, label, active, expanded }: { href: string; label: string; active: boolean; expanded?: boolean }) {
  return (
    <Link
      href={href}
      aria-expanded={expanded}
      aria-current={active ? "page" : undefined}
      className={`group relative inline-flex rounded-full px-4 py-2.5 transition ${active ? "text-white" : "text-white/65 hover:text-white"}`}
    >
      {label}
      <span
        className={`absolute inset-x-4 bottom-1 h-px origin-center bg-fire transition-transform duration-500 ${
          active ? "scale-x-100" : "scale-x-0 group-hover:scale-x-100"
        }`}
      />
    </Link>
  );
}

function ShopFlyout({ category, productsIn }: { category: Category; productsIn: (slug: string) => MenuProduct[] }) {
  if (category.children.length > 0) {
    return (
      <div className="menu-in">
        <p className="hud text-[10px] text-fire">{category.name}</p>
        <ul className="mt-4 grid grid-cols-2 gap-x-6 gap-y-5">
          {category.children.map((child) => (
            <li key={child.id}>
              <a href={`/shop/${child.slug}/`} className="text-sm font-bold text-white transition hover:text-fire">
                {child.name}
              </a>
              <ul className="mt-2 space-y-0.5">
                {productsIn(child.slug)
                  .slice(0, 5)
                  .map((product) => (
                    <li key={product.id}>
                      <a
                        href={`/product/${product.slug}/`}
                        className="block rounded-lg py-1 text-[13px] text-white/55 transition hover:text-white"
                      >
                        {product.name}
                      </a>
                    </li>
                  ))}
              </ul>
            </li>
          ))}
        </ul>
      </div>
    );
  }

  const items = productsIn(category.slug);
  return (
    <div className="menu-in">
      <p className="hud text-[10px] text-fire">{category.name}</p>
      {category.description ? <p className="mt-2 text-xs leading-6 text-white/45">{category.description}</p> : null}
      {items.length === 0 ? (
        <p className="mt-4 text-sm text-white/50">محصولی در این دسته نیست</p>
      ) : (
        <ul className="mt-4 space-y-1">
          {items.slice(0, 8).map((product) => (
            <li key={product.id}>
              <a
                href={`/product/${product.slug}/`}
                className="flex items-center justify-between rounded-xl px-3 py-2.5 text-sm text-white/75 transition hover:bg-white/5 hover:text-white"
              >
                {product.name}
                <ArrowIcon size={14} className="text-fire" />
              </a>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
