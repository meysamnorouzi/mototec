"use client";

import { useEffect } from "react";

const EASE = "cubic-bezier(0.16, 1, 0.3, 1)";

const revealFrom: Record<string, Keyframe> = {
  "": { opacity: 0, transform: "translate3d(0, 36px, 0)", filter: "blur(8px)" },
  scale: { opacity: 0, transform: "scale(0.92)", filter: "blur(8px)" },
  right: { opacity: 0, transform: "translate3d(60px, 0, 0)", filter: "blur(8px)" },
  left: { opacity: 0, transform: "translate3d(-60px, 0, 0)", filter: "blur(8px)" },
  clip: { opacity: 0, clipPath: "inset(0 0 100% 0)" },
};

const revealTo: Record<string, Keyframe> = {
  "": { opacity: 1, transform: "none", filter: "blur(0px)" },
  scale: { opacity: 1, transform: "none", filter: "blur(0px)" },
  right: { opacity: 1, transform: "none", filter: "blur(0px)" },
  left: { opacity: 1, transform: "none", filter: "blur(0px)" },
  clip: { opacity: 1, clipPath: "inset(0 0 0% 0)" },
};

/** Plays an element's entrance. Uses animations rather than classes so React's hydration never sees a changed attribute. */
function reveal(element: Element) {
  const kind = element.getAttribute("data-reveal") ?? "";
  const from = revealFrom[kind] ?? revealFrom[""]!;
  const to = revealTo[kind] ?? revealTo[""]!;
  const delay = parseFloat(getComputedStyle(element).getPropertyValue("--d")) || 0;
  element.animate([from, to], { duration: kind === "clip" ? 1200 : 1050, delay, easing: EASE, fill: "forwards" });
  element.querySelectorAll(".draw-line").forEach((line) => {
    line.animate([{ strokeDashoffset: 1 }, { strokeDashoffset: 0 }], {
      duration: 2200,
      delay: delay + 300,
      easing: EASE,
      fill: "forwards",
    });
  });
}

/**
 * One small runtime for the whole site, so server components can opt in with attributes:
 * - `data-reveal` fades an element in when it scrolls into view (`style={{"--d": "120ms"}}` delays it).
 * - `data-tilt` tilts a card in 3D toward the pointer.
 * - `.spot` cards get `--mx`/`--my` for the glow that follows the pointer.
 * - `--sp` on <html> is the page scroll progress (0–1) for the progress bar.
 */
export function MotionRuntime() {
  useEffect(() => {
    const root = document.documentElement;
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const finePointer = window.matchMedia("(hover: hover) and (pointer: fine)").matches;

    // Reveal ---------------------------------------------------------------
    const seen = new WeakSet<Element>();
    const io = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (!entry.isIntersecting) continue;
          reveal(entry.target);
          io.unobserve(entry.target);
        }
      },
      { rootMargin: "0px 0px -8% 0px", threshold: 0.08 },
    );

    const scan = () => {
      document.querySelectorAll("[data-reveal]").forEach((element) => {
        if (seen.has(element)) return;
        seen.add(element);
        // With reduced motion, CSS already shows everything.
        if (!reduced) io.observe(element);
      });
    };
    scan();

    let scanQueued = false;
    const mo = new MutationObserver(() => {
      if (scanQueued) return;
      scanQueued = true;
      requestAnimationFrame(() => {
        scanQueued = false;
        scan();
      });
    });
    mo.observe(document.body, { childList: true, subtree: true });

    // Scroll progress --------------------------------------------------------
    let scrollQueued = false;
    const onScroll = () => {
      if (scrollQueued) return;
      scrollQueued = true;
      requestAnimationFrame(() => {
        scrollQueued = false;
        const max = root.scrollHeight - window.innerHeight;
        root.style.setProperty("--sp", max > 0 ? String(Math.min(1, window.scrollY / max)) : "0");
      });
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });

    // Tilt + spotlight -----------------------------------------------------
    let current: HTMLElement | null = null;
    const release = (element: HTMLElement) => {
      element.classList.remove("is-tilting");
      element.style.setProperty("--rx", "0deg");
      element.style.setProperty("--ry", "0deg");
    };

    const onMove = (event: PointerEvent) => {
      const target = event.target instanceof Element ? event.target : null;
      const spot = target?.closest<HTMLElement>(".spot, [data-tilt], [data-spot]") ?? null;

      if (current && current !== spot) {
        release(current);
        current = null;
      }
      if (!spot) return;

      const rect = spot.getBoundingClientRect();
      const x = (event.clientX - rect.left) / rect.width;
      const y = (event.clientY - rect.top) / rect.height;
      spot.style.setProperty("--mx", `${x * 100}%`);
      spot.style.setProperty("--my", `${y * 100}%`);

      if (!reduced && spot.hasAttribute("data-tilt")) {
        const strength = Number(spot.dataset.tilt) || 8;
        spot.classList.add("is-tilting");
        spot.style.setProperty("--rx", `${(0.5 - y) * strength}deg`);
        spot.style.setProperty("--ry", `${(x - 0.5) * strength}deg`);
      }
      current = spot;
    };

    const onLeave = () => {
      if (current) release(current);
      current = null;
    };

    // Pointer effects write CSS variables, so wait until the page has loaded and hydrated.
    let pointerTimer = 0;
    const startPointer = () => {
      pointerTimer = window.setTimeout(() => {
        document.addEventListener("pointermove", onMove, { passive: true });
        document.addEventListener("pointerleave", onLeave);
      }, 400);
    };
    if (finePointer) {
      if (document.readyState === "complete") startPointer();
      else window.addEventListener("load", startPointer, { once: true });
    }

    return () => {
      window.clearTimeout(pointerTimer);
      window.removeEventListener("load", startPointer);
      io.disconnect();
      mo.disconnect();
      window.removeEventListener("scroll", onScroll);
      document.removeEventListener("pointermove", onMove);
      document.removeEventListener("pointerleave", onLeave);
    };
  }, []);

  return null;
}
