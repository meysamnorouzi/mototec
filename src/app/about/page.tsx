import Image from "next/image";
import Link from "next/link";

import { CtaBand, InstagramBlock, WhyMototec } from "@/components/home-static";
import { ArrowIcon, BoltIcon, HeadsetIcon, TargetIcon } from "@/components/icons";
import { PageHeader } from "@/components/page-header";
import { pageMeta } from "@/lib/seo";
import { site } from "@/lib/site";

export const metadata = pageMeta({
  title: "درباره ما",
  description:
    "موتوتک فروشگاه تخصصی گجت‌ها و تجهیزات هوشمند موتورسواری است؛ از اینترکام و دوربین کلاه تا دوربین ثبت وقایع خودرو، با مشاوره پیش از خرید.",
  path: "/about",
  image: "/images/helmet-ride.jpg",
});

const pillars = [
  {
    icon: HeadsetIcon,
    title: "ارتباط در مسیر",
    text: "بلوتوث و اینترکام کلاه برای مکالمه، موسیقی و مسیریابی بدون برداشتن دست از فرمان.",
  },
  {
    icon: BoltIcon,
    title: "راحتی در هر فصل",
    text: "دستکش گرمایشی، شارژر و هولدر موبایل؛ گجت‌هایی که سرما و مسافت را کوتاه‌تر می‌کنند.",
  },
  {
    icon: TargetIcon,
    title: "ثبت و امنیت",
    text: "دوربین کلاه و ثبت وقایع برای ثبت مسیر و آرامش خاطر در جاده.",
  },
];

export default function AboutPage() {
  return (
    <>
      <PageHeader
        eyebrow="About · درباره ما"
        title="موتورسواری، یک قدم جلوتر"
        description={site.slogan}
        image="/images/helmet-ride.jpg"
        imageAlt="موتورسوار با کلاه کاسکت"
      />

      {/* overflow-x-clip: the spinning rings are square boxes, and their corners swing past the
          screen edge while they turn. Clip only sideways so the glow above and below stays. */}
      <section className="mx-auto grid max-w-7xl items-center gap-14 overflow-x-clip px-5 py-20 sm:py-28 lg:grid-cols-2">
        <div data-reveal="scale" className="relative mx-auto aspect-square w-full max-w-md">
          <div className="absolute inset-0 rounded-full border border-fire/30 shadow-[0_0_120px_-20px_rgba(255,107,0,0.6),inset_0_0_80px_-20px_rgba(255,107,0,0.5)]" />
          <div className="absolute inset-6 rounded-full border border-dashed border-white/10 [animation:spin_40s_linear_infinite]" />
          <div className="absolute inset-0 rounded-full [animation:spin_8s_linear_infinite] [background:conic-gradient(from_0deg,transparent_0_80%,rgba(255,170,80,0.9)_95%,transparent)] [mask:radial-gradient(circle,transparent_69%,#000_70%,#000_71%,transparent_72%)]" />
          <Image src="/brand/emblem.webp" alt="نشان موتوتک" width={372} height={339} className="absolute inset-[18%] h-auto w-[64%] drop-shadow-[0_0_40px_rgba(255,107,0,0.4)]" />
        </div>

        <div>
          <p className="hud flex items-center gap-3 text-[11px] text-fire" data-reveal>
            <span className="h-px w-8 bg-fire/60" />
            Our story
          </p>
          <h2 className="mt-4 text-3xl font-black leading-tight sm:text-5xl" data-reveal>
            گجت‌هایی که خودمان <span className="fire-text">در مسیر</span> می‌خواهیم
          </h2>
          <p className="mt-6 text-sm leading-8 text-mute sm:text-base sm:leading-9" data-reveal>
            {site.description}
          </p>
          <p className="mt-4 text-sm leading-8 text-mute sm:text-base sm:leading-9" data-reveal>
            موتوتک فروشگاه تخصصی گجت‌های موتورسواری است. هر محصول را قبل از آمدن به ویترین از نگاه یک موتورسوار
            می‌سنجیم: در مسیر واقعی به کار می‌آید؟ اصل است؟ پشتیبانی دارد؟ اگر جواب هر سه «بله» باشد، به فروشگاه
            می‌آید.
          </p>
          <div className="mt-8" data-reveal>
            <Link href="/shop" className="btn btn-fire">
              دیدن محصولات
              <ArrowIcon size={18} className="arrow" />
            </Link>
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-5 pb-10">
        <ul className="grid gap-4 md:grid-cols-3">
          {pillars.map(({ icon: Icon, title, text }, index) => (
            <li key={title} data-reveal style={{ "--d": `${index * 110}ms` } as React.CSSProperties}>
              <div data-tilt="6" className="spot surface h-full rounded-[1.75rem] p-7">
                <Icon size={28} className="text-fire" />
                <h3 className="mt-6 text-xl font-bold">{title}</h3>
                <p className="mt-3 text-sm leading-7 text-mute">{text}</p>
              </div>
            </li>
          ))}
        </ul>
      </section>

      <WhyMototec />
      <InstagramBlock />
      <CtaBand />
    </>
  );
}
