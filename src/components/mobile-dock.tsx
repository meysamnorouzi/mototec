"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

import { BagIcon, BookIcon, HomeIcon, InstagramIcon, PhoneIcon } from "@/components/icons";
import { optionalContact, site } from "@/lib/site";

export function MobileDock() {
  const pathname = usePathname() ?? "/";
  const at = (href: string) => (href === "/" ? pathname === "/" : pathname.startsWith(href));

  return (
    <nav
      className="fixed inset-x-3 bottom-3 z-40 pb-[env(safe-area-inset-bottom)] md:hidden"
      aria-label="میانبر"
      data-ga-area="mobile_dock"
    >
      <ul className="glass grid grid-cols-5 items-end rounded-[1.6rem] px-1 py-1.5 text-[10px] shadow-[0_20px_50px_-10px_rgba(0,0,0,0.9)]">
        <DockItem href="/" label="خانه" active={at("/")} icon={<HomeIcon size={20} />} />
        <DockItem href="/blog" label="بلاگ" active={at("/blog")} icon={<BookIcon size={20} />} />
        <li className="flex justify-center">
          <Link
            href="/shop"
            className="-mt-7 flex h-14 w-14 flex-col items-center justify-center rounded-full bg-gradient-to-br from-ember via-fire to-blaze text-black shadow-[0_0_30px_rgba(255,107,0,0.65)] ring-4 ring-void transition active:scale-90"
            aria-label="فروشگاه"
            aria-current={at("/shop") || at("/product") ? "page" : undefined}
          >
            <BagIcon size={22} />
          </Link>
        </li>
        <li>
          <a
            href={optionalContact.instagram}
            target="_blank"
            rel="noreferrer"
            className="flex flex-col items-center gap-1 py-1.5 text-white/55 transition active:scale-90"
          >
            <InstagramIcon size={20} />
            اینستاگرام
          </a>
        </li>
        <li>
          <a href={`tel:${site.phoneTel}`} className="flex flex-col items-center gap-1 py-1.5 text-white/55 transition active:scale-90">
            <PhoneIcon size={20} />
            تماس
          </a>
        </li>
      </ul>
    </nav>
  );
}

function DockItem({ href, label, active, icon }: { href: string; label: string; active: boolean; icon: React.ReactNode }) {
  return (
    <li>
      <Link
        href={href}
        aria-current={active ? "page" : undefined}
        className={`relative flex flex-col items-center gap-1 py-1.5 transition active:scale-90 ${active ? "text-fire" : "text-white/55"}`}
      >
        {icon}
        {label}
        {active ? <span className="absolute -bottom-0.5 h-1 w-1 rounded-full bg-fire shadow-[0_0_8px_#ff6b00]" /> : null}
      </Link>
    </li>
  );
}
