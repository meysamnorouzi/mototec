import Link from "next/link";

import {
  ArrowIcon,
  BagIcon,
  BoltIcon,
  BoxIcon,
  ChatIcon,
  HeadsetIcon,
  InstagramIcon,
  PhoneIcon,
  ShieldIcon,
  TargetIcon,
  TruckIcon,
} from "@/components/icons";
import { SectionHeading } from "@/components/section-heading";
import { optionalContact, site } from "@/lib/site";
import { whyMototec } from "@/lib/storefront";
import { responsiveImage } from "@/lib/images";

const whyIcons = [TargetIcon, ShieldIcon, TruckIcon, HeadsetIcon];

/* ───────────── Why MotoTec ───────────── */

export function WhyMototec() {
  return (
    <section className="relative overflow-hidden py-20 sm:py-28">
      <div className="grid-bg pointer-events-none absolute inset-0 opacity-70" />
      <div className="relative mx-auto grid max-w-7xl gap-12 px-5 lg:grid-cols-[1fr_1.4fr] lg:gap-20">
        <div className="lg:sticky lg:top-32 lg:self-start">
          <SectionHeading
            index="04"
            eyebrow="Why MotoTec"
            title={
              <>
                چرا <span className="fire-text">موتوتک</span>؟
              </>
            }
            description="هر محصول را با یک معیار انتخاب می‌کنیم: کاربردی، اصل و قابل اعتماد در مسیر."
          />
          <div data-reveal className="hidden lg:block">
            <Link href="/about" className="btn btn-ghost group">
              بیشتر درباره ما
              <ArrowIcon size={16} className="arrow" />
            </Link>
          </div>
        </div>

        <ul className="grid gap-4 sm:grid-cols-2">
          {whyMototec.map((item, index) => {
            const Icon = whyIcons[index % whyIcons.length]!;
            return (
              <li
                key={item.title}
                data-reveal
                style={{ "--d": `${index * 100}ms` } as React.CSSProperties}
                className={index % 2 === 1 ? "sm:translate-y-12" : ""}
              >
                <div data-tilt="6" className="spot group surface h-full rounded-[1.75rem] p-7">
                  <div className="flex items-start justify-between">
                    <span className="relative flex h-14 w-14 items-center justify-center rounded-2xl bg-gradient-to-br from-fire/25 to-fire/5 text-fire ring-1 ring-fire/30 transition duration-500 group-hover:scale-110 group-hover:bg-fire group-hover:text-black group-hover:shadow-[0_0_40px_rgba(255,107,0,0.6)]">
                      <Icon size={26} />
                    </span>
                    <span className="font-tech text-4xl font-bold italic text-white/[0.06]">
                      {String(index + 1).padStart(2, "0")}
                    </span>
                  </div>
                  <h3 className="mt-8 text-xl font-bold">{item.title}</h3>
                  <p className="mt-3 text-sm leading-7 text-mute">{item.text}</p>
                </div>
              </li>
            );
          })}
        </ul>
      </div>
    </section>
  );
}

/* ───────────── How to order ───────────── */

const steps = [
  { icon: BagIcon, title: "انتخاب گجت", text: "محصول مناسب را در فروشگاه پیدا کنید یا برای انتخاب از ما مشاوره بگیرید." },
  { icon: ChatIcon, title: "ثبت سفارش", text: "با تماس تلفنی یا دایرکت اینستاگرام، سفارش را نهایی کنید." },
  { icon: BoxIcon, title: "ارسال به سراسر ایران", text: "کالا با بسته‌بندی امن، در کوتاه‌ترین زمان به دستتان می‌رسد." },
];

export function HowToOrder() {
  return (
    <section className="mx-auto max-w-7xl px-5 py-20 sm:py-28">
      <SectionHeading
        index="06"
        eyebrow="How to order"
        title={
          <>
            سفارش در <span className="fire-text">سه قدم</span>
          </>
        }
      />
      <div className="relative" data-reveal>
        <svg
          className="pointer-events-none absolute inset-x-[16%] top-10 hidden h-4 w-[68%] md:block"
          viewBox="0 0 100 4"
          preserveAspectRatio="none"
          aria-hidden
        >
          <line x1="100" y1="2" x2="0" y2="2" stroke="rgb(255 255 255 / 0.08)" strokeWidth="0.4" />
          <line
            className="draw-line"
            pathLength={1}
            x1="100"
            y1="2"
            x2="0"
            y2="2"
            stroke="url(#step-fire)"
            strokeWidth="0.5"
          />
          <defs>
            <linearGradient id="step-fire" x1="1" x2="0">
              <stop offset="0" stopColor="#ffc066" />
              <stop offset="0.5" stopColor="#ff6b00" />
              <stop offset="1" stopColor="#ff3d00" />
            </linearGradient>
          </defs>
        </svg>
        <ol className="grid gap-10 md:grid-cols-3 md:gap-6">
          {steps.map(({ icon: Icon, title, text }, index) => (
            <li
              key={title}
              data-reveal
              style={{ "--d": `${300 + index * 250}ms` } as React.CSSProperties}
              className="relative flex flex-col items-center text-center"
            >
              <span className="relative flex h-20 w-20 items-center justify-center rounded-full border border-fire/40 bg-void text-fire shadow-[0_0_40px_-5px_rgba(255,107,0,0.5)]">
                <span className="absolute inset-1.5 rounded-full border border-dashed border-fire/30 [animation:spin_14s_linear_infinite]" />
                <Icon size={28} />
                <span className="absolute -top-1 -left-1 flex h-7 w-7 items-center justify-center rounded-full bg-fire font-tech text-xs font-bold text-black">
                  {index + 1}
                </span>
              </span>
              <h3 className="mt-6 text-xl font-bold">{title}</h3>
              <p className="mt-3 max-w-xs text-sm leading-7 text-mute">{text}</p>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}

/* ───────────── Instagram ───────────── */

const highlights = [
  { label: "نکات", image: "/images/helmet-ride.jpg" },
  { label: "محصولات", image: "/images/helmet-intercom.jpg" },
  { label: "بلوتوث کلاه", image: "/images/helmet-camera.jpg" },
  { label: "دستکش گرمایشی", image: "/images/night-ride.jpg" },
  { label: "ارسالی‌ها", image: "/images/dashcam-device.jpg" },
  { label: "نحوه سفارش", image: "/images/dashcam-road.jpg" },
];

const feed = [
  "/images/helmet-intercom.jpg",
  "/images/night-ride.jpg",
  "/images/helmet-camera.jpg",
  "/images/dashcam-road.jpg",
  "/images/helmet-ride.jpg",
  "/images/dashcam-device.jpg",
];

export function InstagramBlock() {
  return (
    <section className="mx-auto max-w-7xl px-5 py-20 sm:py-28">
      <div
        data-reveal="scale"
        className="relative isolate overflow-hidden rounded-[2.25rem] border border-white/10 bg-carbon p-7 sm:p-12 lg:p-16"
      >
        <div className="absolute -left-40 -top-40 -z-10 h-[30rem] w-[30rem] rounded-full bg-fire/20 blur-[130px]" />
        <div className="absolute -bottom-40 right-0 -z-10 h-80 w-80 rounded-full bg-blaze/10 blur-[120px]" />
        <div className="grid-bg absolute inset-0 -z-10 opacity-40" />

        <div className="grid items-center gap-12 lg:grid-cols-[1.1fr_1fr]">
          <div>
            <p className="hud flex items-center gap-3 text-[11px] text-fire">
              <InstagramIcon size={16} />
              Follow the ride
            </p>
            <h2 className="mt-5 text-4xl font-black leading-tight sm:text-6xl">
              همراه ما در
              <br />
              <span className="fire-text">اینستاگرام</span>
            </h2>
            <p className="mt-5 max-w-md text-sm leading-8 text-mute sm:text-base">
              معرفی گجت‌های تازه، نکته‌های موتورسواری، ارسالی‌های هر روز و پاسخ سریع در دایرکت.
            </p>

            <ul className="mt-8 flex gap-4 overflow-x-auto pb-2 [scrollbar-width:none]">
              {highlights.map((item, index) => (
                <li
                  key={item.label}
                  data-reveal
                  style={{ "--d": `${200 + index * 70}ms` } as React.CSSProperties}
                  className="flex w-[4.5rem] shrink-0 flex-col items-center gap-2"
                >
                  <a
                    href={optionalContact.instagram}
                    target="_blank"
                    rel="noreferrer"
                    className="group block rounded-full bg-gradient-to-tr from-blaze via-fire to-gold p-[2px] transition hover:scale-105"
                    aria-label={item.label}
                  >
                    <span className="block rounded-full bg-carbon p-[3px]">
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img {...responsiveImage(item.image)} sizes="56px" alt="" loading="lazy" decoding="async" className="h-14 w-14 rounded-full object-cover" />
                    </span>
                  </a>
                  <span className="w-full truncate text-center text-[11px] text-white/60">{item.label}</span>
                </li>
              ))}
            </ul>

            <a
              href={optionalContact.instagram}
              target="_blank"
              rel="noreferrer"
              className="btn btn-fire mt-8"
            >
              <InstagramIcon size={18} />
              دنبال کردن <span dir="ltr">@{site.instagramHandle}</span>
            </a>
          </div>

          <div className="relative mx-auto w-full max-w-sm" data-tilt="8">
            <div className="rounded-[2.5rem] border border-white/10 bg-void p-3 shadow-[0_40px_100px_-30px_rgba(255,107,0,0.45)]">
              <div className="flex items-center gap-3 px-3 pb-3 pt-2">
                <span className="rounded-full bg-gradient-to-tr from-blaze via-fire to-gold p-[2px]">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src="/brand/logo-192.webp" alt="" width={40} height={40} loading="lazy" className="h-10 w-10 rounded-full border-2 border-void object-cover" />
                </span>
                <div className="min-w-0 flex-1" dir="ltr">
                  <p className="truncate text-sm font-semibold">{site.instagramHandle}</p>
                  <p className="truncate text-[11px] text-white/45">MOTO TEC | {site.tagline}</p>
                </div>
                <BoltIcon size={18} className="text-fire" />
              </div>
              <ul className="grid grid-cols-3 gap-1 overflow-hidden rounded-[1.75rem]">
                {feed.map((src, index) => (
                  <li key={src} className="group relative aspect-square overflow-hidden">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      {...responsiveImage(src)}
                      sizes="128px"
                      alt=""
                      loading="lazy"
                      decoding="async"
                      className="shot h-full w-full object-cover"
                      style={{ transitionDelay: `${index * 40}ms` }}
                    />
                  </li>
                ))}
              </ul>
            </div>
            <div className="glass absolute -bottom-5 -right-4 flex items-center gap-2 rounded-2xl px-4 py-3 text-xs shadow-xl sm:-right-8">
              <span className="pulse-dot h-2 w-2 rounded-full bg-fire" />
              پاسخ سریع در دایرکت
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

/* ───────────── Closing CTA ───────────── */

export function CtaBand() {
  return (
    <section className="mx-auto max-w-7xl px-5 pb-28 pt-10">
      <div
        data-reveal="scale"
        className="relative isolate overflow-hidden rounded-[2.25rem] bg-gradient-to-br from-ember via-fire to-blaze p-8 text-black sm:p-14"
      >
        <div className="absolute inset-0 -z-10 opacity-25 [background-image:repeating-linear-gradient(-45deg,transparent_0_14px,rgba(0,0,0,0.35)_14px_16px)]" />
        <p
          className="pointer-events-none absolute -bottom-10 -left-4 -z-10 font-tech text-[9rem] font-bold italic leading-none text-black/10 sm:text-[14rem]"
          dir="ltr"
          aria-hidden
        >
          RIDE
        </p>
        <div className="flex flex-col gap-8 lg:flex-row lg:items-center lg:justify-between">
          <div className="max-w-2xl">
            <h2 className="text-3xl font-black leading-tight sm:text-5xl">مطمئن نیستی کدوم مدل به کارت میاد؟</h2>
            <p className="mt-4 text-sm leading-8 text-black/70 sm:text-base">
              مدل موتور، نوع کلاه و نیازت را بگو؛ قبل از خرید بهترین گزینه را با هم انتخاب می‌کنیم.
            </p>
          </div>
          <div className="flex shrink-0 flex-col gap-3 sm:flex-row">
            <a
              href={`tel:${site.phoneTel}`}
              className="btn bg-black text-white shadow-[0_20px_40px_-15px_rgba(0,0,0,0.7)] hover:-translate-y-0.5"
            >
              <PhoneIcon size={18} />
              {site.phoneDisplay}
            </a>
            <a
              href={optionalContact.instagram}
              target="_blank"
              rel="noreferrer"
              className="btn border border-black/30 bg-white/20 hover:-translate-y-0.5 hover:bg-white/35"
            >
              <InstagramIcon size={18} />
              دایرکت اینستاگرام
            </a>
          </div>
        </div>
      </div>
    </section>
  );
}
