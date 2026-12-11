"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useState } from "react";

import { ArrowIcon, InstagramIcon, MailIcon, PhoneIcon, SendIcon } from "@/components/icons";
import { Wordmark } from "@/components/site-header";
import { loadCategoryTree, loadPostCategoryTree } from "@/lib/live";
import { optionalContact, site } from "@/lib/site";
import { orderedStorefrontCategories, visibleTopics } from "@/lib/storefront";
import type { Category } from "@/lib/types";

export function SiteFooter() {
  const [categories, setCategories] = useState<Category[]>([]);
  const [topics, setTopics] = useState<Category[]>([]);

  useEffect(() => {
    let active = true;
    Promise.all([loadCategoryTree(), loadPostCategoryTree()])
      .then(([tree, postTree]) => {
        if (!active) return;
        setCategories(orderedStorefrontCategories(tree));
        setTopics(visibleTopics(postTree));
      })
      .catch(() => {});
    return () => {
      active = false;
    };
  }, []);

  const socials = [
    { href: optionalContact.instagram, label: "اینستاگرام", icon: InstagramIcon },
    optionalContact.telegram ? { href: optionalContact.telegram, label: "تلگرام", icon: SendIcon } : null,
    optionalContact.whatsapp ? { href: optionalContact.whatsapp, label: "واتساپ", icon: PhoneIcon } : null,
    optionalContact.email ? { href: `mailto:${optionalContact.email}`, label: "ایمیل", icon: MailIcon } : null,
  ].filter((item) => item != null);

  return (
    <footer className="relative mt-auto overflow-hidden border-t border-white/5 bg-carbon">
      <div className="fire-line absolute inset-x-0 top-0 opacity-50" />
      <div className="pointer-events-none absolute -top-40 left-1/2 h-80 w-[40rem] -translate-x-1/2 rounded-full bg-fire/10 blur-[120px]" />

      <div className="relative mx-auto grid max-w-7xl gap-12 px-5 pb-10 pt-20 sm:grid-cols-2 lg:grid-cols-[1.4fr_1fr_1fr_1.2fr]">
        <div data-reveal>
          <Link href="/" className="flex items-center gap-3">
            <span className="relative h-14 w-14 overflow-hidden rounded-full ring-1 ring-fire/40">
              <Image src="/brand/logo-192.webp" alt="" fill sizes="56px" loading="eager" className="scale-[1.12] object-cover" />
            </span>
            <span>
              <Wordmark className="text-2xl" />
              <span className="mt-1 block text-xs text-white/45">{site.tagline}</span>
            </span>
          </Link>
          <p className="mt-6 max-w-sm text-sm leading-8 text-white/55">{site.description}</p>
          <ul className="mt-6 flex gap-2">
            {socials.map(({ href, label, icon: Icon }) => (
              <li key={label}>
                <a
                  href={href}
                  target="_blank"
                  rel="noreferrer"
                  aria-label={label}
                  className="flex h-11 w-11 items-center justify-center rounded-full border border-white/10 text-white/70 transition duration-300 hover:-translate-y-1 hover:border-fire hover:bg-fire hover:text-black"
                >
                  <Icon size={18} />
                </a>
              </li>
            ))}
          </ul>
        </div>

        <FooterColumn title="فروشگاه" delay={80}>
          <li>
            <FooterLink href="/shop">همه محصولات</FooterLink>
          </li>
          {categories.map((category) => (
            <li key={category.id}>
              <FooterLink href={`/shop/${category.slug}/`} plain>
                {category.name}
              </FooterLink>
            </li>
          ))}
        </FooterColumn>

        <FooterColumn title="بلاگ و راهنما" delay={160}>
          <li>
            <FooterLink href="/blog">همه نوشته‌ها</FooterLink>
          </li>
          {topics.map((topic) => (
            <li key={topic.id}>
              <FooterLink href={`/blog/category/${topic.slug}/`} plain>
                {topic.name}
              </FooterLink>
            </li>
          ))}
          <li>
            <FooterLink href="/about">درباره موتوتک</FooterLink>
          </li>
          <li>
            <FooterLink href="/contact">تماس با ما</FooterLink>
          </li>
        </FooterColumn>

        <div data-reveal style={{ "--d": "240ms" } as React.CSSProperties}>
          <p className="hud text-[10px] text-fire">سفارش و مشاوره</p>
          <a href={`tel:${site.phoneTel}`} className="group mt-5 block">
            <span className="block text-xs text-white/45">تماس مستقیم</span>
            <span className="mt-1 flex items-center gap-2 text-2xl font-black transition group-hover:text-fire">
              {site.phoneDisplay}
              <ArrowIcon size={18} className="arrow text-fire" />
            </span>
          </a>
          <a href={optionalContact.instagram} target="_blank" rel="noreferrer" className="group mt-5 block">
            <span className="block text-xs text-white/45">دایرکت اینستاگرام</span>
            <span className="mt-1 inline-block font-tech text-lg font-semibold transition group-hover:text-fire" dir="ltr">
              @{site.instagramHandle}
            </span>
          </a>
          {optionalContact.address ? <p className="mt-5 text-sm leading-7 text-white/55">{optionalContact.address}</p> : null}
          {optionalContact.hours ? <p className="mt-2 text-sm text-white/55">{optionalContact.hours}</p> : null}
        </div>
      </div>

      <div data-spot className="relative mx-auto max-w-7xl select-none px-5" aria-hidden>
        <p
          className="text-outline text-center font-tech text-[22vw] font-bold italic leading-[0.8] tracking-tighter lg:text-[15rem]"
          dir="ltr"
          data-reveal="clip"
        >
          MOTOTEC
        </p>
        <p
          className="pointer-events-none absolute inset-x-5 top-0 text-center font-tech text-[22vw] font-bold italic leading-[0.8] tracking-tighter text-fire lg:text-[15rem]"
          dir="ltr"
          style={{
            WebkitMaskImage: "radial-gradient(300px circle at var(--mx, 50%) var(--my, 50%), #000, transparent 70%)",
            maskImage: "radial-gradient(300px circle at var(--mx, 50%) var(--my, 50%), #000, transparent 70%)",
          }}
        >
          MOTOTEC
        </p>
      </div>

      <div className="relative border-t border-white/5">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-3 px-5 py-6 pb-28 text-xs text-white/40 md:pb-6">
          <p>© {site.nameFa} — تمامی حقوق محفوظ است.</p>
          <button
            type="button"
            onClick={() => window.scrollTo({ top: 0, behavior: "smooth" })}
            className="flex items-center gap-2 rounded-full border border-white/10 px-4 py-2 transition hover:border-fire hover:text-fire"
          >
            بازگشت به بالا
            <ArrowIcon size={14} className="rotate-90" />
          </button>
          <p className="font-tech" dir="ltr">
            {site.domain}
          </p>
        </div>
      </div>
    </footer>
  );
}

function FooterColumn({ title, delay, children }: { title: string; delay: number; children: React.ReactNode }) {
  return (
    <div data-reveal style={{ "--d": `${delay}ms` } as React.CSSProperties}>
      <p className="hud text-[10px] text-fire">{title}</p>
      <ul className="mt-5 space-y-3 text-sm">{children}</ul>
    </div>
  );
}

function FooterLink({ href, plain = false, children }: { href: string; plain?: boolean; children: React.ReactNode }) {
  const className = "group inline-flex items-center gap-2 text-white/60 transition hover:text-white";
  const inner = (
    <>
      <span className="h-px w-0 bg-fire transition-all duration-300 group-hover:w-4" />
      {children}
    </>
  );
  return plain ? (
    <a href={href} className={className}>
      {inner}
    </a>
  ) : (
    <Link href={href} className={className}>
      {inner}
    </Link>
  );
}
