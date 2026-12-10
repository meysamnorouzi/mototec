"use client";

import { HeroCopy, ScrollCue } from "@/components/hero-copy";
import { RideScene } from "@/components/ride-scene";

/** Hero style "ride": opens on the glowing exhaust, then pulls back to the whole bike riding through the night. */
export function HeroRide() {
  return (
    <section className="relative isolate flex min-h-[100svh] overflow-hidden bg-void" aria-label="معرفی موتوتک">
      <RideScene />

      {/* Shading keeps the copy readable over the scene. */}
      <div className="pointer-events-none absolute inset-x-0 bottom-0 z-[2] h-[58%] bg-gradient-to-t from-void via-void/75 to-transparent lg:hidden" />
      <div className="pointer-events-none absolute inset-0 z-[2] hidden bg-gradient-to-l from-void/85 via-void/30 to-transparent lg:block" />
      <div className="pointer-events-none absolute inset-x-0 bottom-0 z-[2] h-32 bg-gradient-to-t from-void to-transparent" />
      <div className="pointer-events-none absolute inset-x-0 top-0 z-[2] h-32 bg-gradient-to-b from-void/80 to-transparent" />

      <HeroCopy delay={1500} className="pb-28 pt-[54svh] sm:pt-[56svh] lg:justify-center lg:pb-24 lg:pt-28" />

      <ScrollCue />
    </section>
  );
}
