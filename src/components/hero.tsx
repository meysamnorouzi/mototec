import { HeroRide } from "@/components/hero-ride";
import { HeroRing } from "@/components/hero-ring";
import { site } from "@/lib/site";

/** Picks the home hero. Switch styles with `heroStyle` in src/lib/site.ts. */
export function Hero() {
  return site.heroStyle === "ring" ? <HeroRing /> : <HeroRide />;
}
