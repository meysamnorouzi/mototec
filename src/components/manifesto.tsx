"use client";

import { useEffect, useRef } from "react";
import { responsiveImage } from "@/lib/images";

const text =
  "هر سفر با موتور قصهٔ خودش را دارد. ما گجت‌هایی می‌آوریم که این قصه را امن‌تر، هوشمندتر و لذت‌بخش‌تر کنند؛ چون موتورسواری یعنی همیشه یک قدم جلوتر بودن.";
const hot = new Set(["امن‌تر،", "هوشمندتر", "لذت‌بخش‌تر", "جلوتر"]);

/** Words light up one by one as the section scrolls through the viewport. */
export function Manifesto() {
  const sectionRef = useRef<HTMLElement>(null);
  const imageRef = useRef<HTMLDivElement>(null);
  const words = text.split(" ");

  useEffect(() => {
    const section = sectionRef.current;
    if (!section) return;
    const spans = Array.from(section.querySelectorAll<HTMLSpanElement>(".lit-word"));
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reduced) {
      spans.forEach((span) => span.classList.add("is-lit"));
      return;
    }

    let queued = false;
    const update = () => {
      queued = false;
      const rect = section.getBoundingClientRect();
      const view = window.innerHeight;
      const progress = Math.min(1, Math.max(0, (view * 0.75 - rect.top) / (rect.height * 0.75)));
      const lit = Math.round(progress * spans.length * 1.15);
      spans.forEach((span, index) => span.classList.toggle("is-lit", index < lit));
      if (imageRef.current) {
        const shift = (rect.top + rect.height / 2 - view / 2) * -0.12;
        imageRef.current.style.transform = `translate3d(0, ${shift}px, 0) scale(1.2)`;
      }
    };
    const onScroll = () => {
      if (queued) return;
      queued = true;
      requestAnimationFrame(update);
    };
    update();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    return () => {
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
    };
  }, []);

  return (
    <section ref={sectionRef} className="relative isolate overflow-hidden py-32 sm:py-48">
      <div ref={imageRef} className="absolute inset-0 -z-10 will-change-transform">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img {...responsiveImage("/images/night-ride.jpg")} sizes="100vw" alt="" loading="lazy" decoding="async" className="h-full w-full object-cover opacity-35" />
      </div>
      <div className="absolute inset-0 -z-10 bg-gradient-to-b from-void via-void/60 to-void" />
      <div className="grid-bg absolute inset-0 -z-10 opacity-50" />

      <div className="mx-auto max-w-5xl px-5">
        <p className="hud mb-8 flex items-center gap-3 text-[11px] text-fire" data-reveal>
          <span className="text-white/35">03</span>
          <span className="h-px w-8 bg-fire/60" />
          Ride manifesto
        </p>
        <p className="text-3xl font-black leading-[1.6] sm:text-5xl sm:leading-[1.55]">
          {words.map((word, index) => (
            <span key={`${word}-${index}`} className={`lit-word ${hot.has(word) ? "hot" : ""}`}>
              {word}{" "}
            </span>
          ))}
        </p>
      </div>
    </section>
  );
}
