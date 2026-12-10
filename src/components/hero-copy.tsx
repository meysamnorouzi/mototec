"use client";

import Link from "next/link";
import { useEffect, useState, type CSSProperties } from "react";

import { ArrowIcon, HeadsetIcon, InstagramIcon, ShieldIcon, TruckIcon } from "@/components/icons";
import { SplitWords } from "@/components/split-words";
import { optionalContact, site } from "@/lib/site";

const cycle = ["بلوتوث و اینترکام کلاه", "دستکش گرمایشی", "دوربین ثبت وقایع", "هولدر و شارژر موبایل"];

const promises = [
  { icon: TruckIcon, title: "ارسال به سراسر ایران" },
  { icon: ShieldIcon, title: "ضمانت اصالت کالا" },
  { icon: HeadsetIcon, title: "مشاوره قبل از خرید" },
];

/**
 * Headline, copy and buttons shared by every hero style.
 * `delay` holds the whole entrance back (ms), so a hero can play its own intro first.
 */
export function HeroCopy({ className, delay = 0 }: { className: string; delay?: number }) {
  const at = (ms: number) => ({ "--d": `${ms + delay}ms` }) as CSSProperties;

  return (
    <div className={`relative z-10 mx-auto flex w-full max-w-7xl flex-col justify-end px-5 ${className}`}>
      <div className="lg:w-[54%]">
        <p className="hud fade-up flex items-center gap-3 text-[11px] text-white/60" style={at(100)}>
          <span className="pulse-dot h-2 w-2 rounded-full bg-fire" />
          <span>{site.nameEn}</span>
          <span className="h-px w-8 bg-white/25" />
          <span className="font-sans tracking-normal normal-case">{site.tagline}</span>
        </p>

        <h1 className="mt-5 text-[2.6rem] font-black leading-[1.15] tracking-tight sm:text-6xl lg:text-[5.2rem]">
          <SplitWords text="موتورسواری،" base={200 + delay} />
          <br />
          <SplitWords text="یک قدم جلوتر" base={380 + delay} wordClassName="fire-text" />
        </h1>

        <p className="fade-up mt-5 max-w-xl text-[15px] leading-7 text-white/70 sm:mt-6 sm:text-lg sm:leading-8" style={at(750)}>
          {site.slogan}؛ گجت‌ها و تجهیزات هوشمندی که هر سفر با موتور را امن‌تر، راحت‌تر و لذت‌بخش‌تر می‌کنند.
        </p>
        <p className="fade-up mt-4 hidden items-center gap-3 text-sm text-white/50 sm:flex" style={at(820)}>
          <span className="h-px w-6 bg-fire" />
          <span>در ویترین:</span>
          <WordCycle words={cycle} />
        </p>

        <div className="fade-up mt-7 flex gap-3 sm:mt-9" style={at(900)}>
          <Link href="/shop" className="btn btn-fire flex-1 px-4 sm:flex-none sm:px-6">
            ورود به فروشگاه
            <ArrowIcon className="arrow" size={18} />
          </Link>
          <a href={optionalContact.instagram} target="_blank" rel="noreferrer" className="btn btn-ghost flex-1 px-4 sm:flex-none sm:px-6">
            <InstagramIcon size={18} />
            <span dir="ltr">@{site.instagramHandle}</span>
          </a>
        </div>

        <ul className="fade-up mt-12 hidden gap-3 sm:flex" style={at(1100)}>
          {promises.map(({ icon: Icon, title }) => (
            <li key={title} className="glass flex items-center gap-2.5 rounded-2xl px-4 py-3 text-sm text-white/80">
              <Icon size={18} className="text-fire" />
              {title}
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}

export function ScrollCue() {
  return (
    <div className="pointer-events-none absolute bottom-24 left-1/2 z-10 hidden -translate-x-1/2 flex-col items-center gap-2 md:bottom-8 md:flex">
      <span className="hud text-[10px] text-white/40">Scroll</span>
      <span className="relative h-10 w-px overflow-hidden bg-white/10">
        <span className="scroll-cue absolute inset-x-0 top-0 h-4 bg-fire" />
      </span>
    </div>
  );
}

function WordCycle({ words }: { words: string[] }) {
  const [state, setState] = useState({ index: 0, previous: -1 });

  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const timer = window.setInterval(() => {
      setState(({ index }) => ({ index: (index + 1) % words.length, previous: index }));
    }, 2600);
    return () => window.clearInterval(timer);
  }, [words.length]);

  return (
    <span className="word-cycle font-semibold text-white">
      {words.map((word, wordIndex) => (
        <span
          key={word}
          className={wordIndex === state.index ? "is-on" : wordIndex === state.previous ? "is-off" : undefined}
          aria-hidden={wordIndex !== state.index}
        >
          {word}
        </span>
      ))}
    </span>
  );
}
