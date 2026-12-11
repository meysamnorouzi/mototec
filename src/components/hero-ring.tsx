"use client";

import Image from "next/image";
import { useCallback, useRef } from "react";

import { FireRing, type RingLayout } from "@/components/fire-ring";
import { HeroCopy, ScrollCue } from "@/components/hero-copy";

/** Hero style "ring": the logo's fire ring in WebGL with the emblem floating inside it. */
export function HeroRing() {
  const sectionRef = useRef<HTMLElement>(null);
  const emblemRef = useRef<HTMLDivElement>(null);

  const onLayout = useCallback((layout: RingLayout) => {
    const section = sectionRef.current;
    if (!section) return;
    section.style.setProperty("--cx", `${layout.cx}px`);
    section.style.setProperty("--cy", `${layout.cy}px`);
    section.style.setProperty("--r", `${layout.r}px`);
  }, []);

  const onTilt = useCallback((x: number, y: number, fade: number) => {
    const emblem = emblemRef.current;
    if (!emblem) return;
    emblem.style.setProperty("--tx", `${x}rad`);
    emblem.style.setProperty("--ty", `${-y}rad`);
    emblem.style.setProperty("--es", String(1 + fade * 0.5));
    emblem.style.opacity = String(1 - fade * 0.9);
  }, []);

  return (
    <section
      ref={sectionRef}
      className="relative isolate flex min-h-[100svh] overflow-hidden bg-void"
      aria-label="معرفی موتوتک"
    >
      <FireRing onLayout={onLayout} onTilt={onTilt} />

      <div
        ref={emblemRef}
        className="hero-emblem pointer-events-none absolute z-[1]"
        style={{ left: "var(--cx, 30%)", top: "var(--cy, 50%)", width: "calc(var(--r, 200px) * 1.18)" }}
        aria-hidden
      >
        <Image src="/brand/emblem.webp" alt="" width={372} height={339} preload className="h-auto w-full" />
      </div>

      {/* Edge shading keeps text readable over the ring and grid. */}
      <div className="pointer-events-none absolute inset-0 z-[2] bg-gradient-to-t from-void via-void/40 to-transparent lg:bg-gradient-to-l lg:from-void/85 lg:via-void/25 lg:to-transparent" />
      <div className="pointer-events-none absolute inset-x-0 bottom-0 z-[2] h-40 bg-gradient-to-t from-void to-transparent" />

      <HeroCopy className="pb-28 pt-[46svh] sm:pb-28 sm:pt-[52svh] lg:justify-center lg:pb-24 lg:pt-28" />

      <ScrollCue />

      <p className="hud pointer-events-none absolute bottom-8 left-6 z-10 hidden text-[10px] text-white/30 lg:block" dir="ltr">
        Smart riding gear · Shipping all over Iran
      </p>
    </section>
  );
}
