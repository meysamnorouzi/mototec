"use client";

import dynamic from "next/dynamic";
import { useCallback, useLayoutEffect, useMemo, useRef, useState } from "react";

import { SplitWords } from "@/components/split-words";
import { formatNumber } from "@/lib/format";
import { models } from "@/lib/moto/models";

import { Advisor } from "./advisor";
import { BikeStage, type StageTarget } from "./bike-stage";
import { setHash, useHashParams } from "./hash";
import { StageContext, type StageControl, type StageShow } from "./shared";

const Compare = dynamic(() => import("./compare").then((mod) => mod.Compare), { ssr: false, loading: () => <PanelLoading /> });
const Owner = dynamic(() => import("./owner").then((mod) => mod.Owner), { ssr: false, loading: () => <PanelLoading /> });
const PartsGear = dynamic(() => import("./parts-gear").then((mod) => mod.PartsGear), { ssr: false, loading: () => <PanelLoading /> });

const tabs = [
  { id: "advisor", label: "مشاور خرید", en: "Advisor" },
  { id: "compare", label: "مقایسه", en: "Compare" },
  { id: "owner", label: "مالکان", en: "Owners" },
  { id: "gear", label: "قطعات و گجت", en: "Gear" },
] as const;

type TabId = (typeof tabs)[number]["id"];

const intro: StageShow = {
  silhouette: "naked",
  color: "#ff6b00",
  title: "موتور بعدی تو",
  sub: `${formatNumber(models.length)} مدل بازار ایران`,
};

export function LabShell() {
  const params = useHashParams();
  const requested = params.get("tab");
  const tab: TabId = tabs.some((item) => item.id === requested) ? (requested as TabId) : "advisor";

  const [shown, setShown] = useState<StageShow>(intro);
  const [target, setTarget] = useState<StageTarget>({ silhouette: intro.silhouette, color: intro.color, scan: 0, lit: false });

  const show = useCallback<StageControl["show"]>((bike, options) => {
    setShown((current) =>
      current.title === bike.title && current.silhouette === bike.silhouette && current.color === bike.color && current.real?.id === bike.real?.id
        ? current
        : bike,
    );
    setTarget((current) => {
      const lit = options?.lit ?? current.lit;
      const scan = options?.scan ? current.scan + 1 : current.scan;
      if (
        current.silhouette === bike.silhouette &&
        current.color === bike.color &&
        current.lit === lit &&
        current.scan === scan &&
        current.real?.id === bike.real?.id
      ) {
        return current;
      }
      return { silhouette: bike.silhouette, color: bike.color, lit, scan, real: bike.real };
    });
  }, []);
  const control = useMemo(() => ({ show }), [show]);

  return (
    <StageContext.Provider value={control}>
      <section className="relative isolate overflow-hidden pt-28 sm:pt-32">
        <div className="grid-bg pointer-events-none absolute inset-0 opacity-70" />
        <div className="pointer-events-none absolute -top-40 left-1/3 h-96 w-96 rounded-full bg-fire/20 blur-[140px]" />
        <div className="relative mx-auto max-w-7xl px-5 pb-4">
          <p className="hud fade-up flex items-center gap-3 text-[11px] text-fire">
            <span className="h-px w-8 bg-fire/70" />
            Moto Lab · آزمایشگاه موتوتک
          </p>
          <h1 className="mt-4 max-w-3xl text-4xl font-black leading-[1.2] sm:text-6xl">
            <SplitWords text="موتور درست را پیدا کن" base={120} />
          </h1>
          <p className="fade-up mt-4 max-w-2xl text-sm leading-8 text-white/60 sm:text-base" style={{ "--d": "400ms" } as React.CSSProperties}>
            چند سؤال ساده، و از بین مدل‌های بازار ایران همانی که به کار، بودجه و قدت می‌خورد پیدا می‌شود. بعد مقایسه کن، سرویس‌هایش را
            ببین و گجت‌های مناسبش را پیدا کن.
          </p>
          <div className="flex flex-wrap items-center gap-x-6 gap-y-3">
            <TabBar tab={tab} />
            {/* Relative, so the private address is written only in the route folder name. */}
            <a href="insight/" className="fade-up mt-8 inline-flex items-center gap-2 text-xs text-white/50 transition hover:text-fire" style={{ "--d": "650ms" } as React.CSSProperties}>
              <span className="h-1.5 w-1.5 rounded-full bg-fire shadow-[0_0_8px_#ff6b00]" />
              بینش بازار و رقبا
            </a>
          </div>
        </div>
      </section>

      <section className="relative mx-auto grid max-w-7xl gap-6 px-5 pb-28 pt-6 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.08fr)] lg:gap-10">
        <div className="lg:sticky lg:top-24 lg:h-[calc(100svh-7.5rem)] lg:self-start">
          <StagePanel target={target} shown={shown} />
        </div>
        <div key={tab} className="tab-in min-w-0">
          {tab === "advisor" ? <Advisor /> : null}
          {tab === "compare" ? <Compare /> : null}
          {tab === "owner" ? <Owner /> : null}
          {tab === "gear" ? <PartsGear /> : null}
        </div>
      </section>
    </StageContext.Provider>
  );
}

function TabBar({ tab }: { tab: TabId }) {
  const listRef = useRef<HTMLDivElement>(null);
  const [indicator, setIndicator] = useState<{ left: number; width: number } | null>(null);

  useLayoutEffect(() => {
    const list = listRef.current;
    if (!list) return;
    const measure = () => {
      const active = list.querySelector<HTMLElement>(`[data-tab="${tab}"]`);
      if (active) setIndicator({ left: active.offsetLeft, width: active.offsetWidth });
    };
    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(list);
    return () => observer.disconnect();
  }, [tab]);

  return (
    <div className="fade-up relative z-30 mt-8" style={{ "--d": "550ms" } as React.CSSProperties}>
      <div
        ref={listRef}
        role="tablist"
        aria-label="ابزارهای آزمایشگاه"
        className="glass relative flex gap-1 overflow-x-auto rounded-full p-1.5 shadow-[0_20px_50px_-25px_rgba(0,0,0,0.9)] [scrollbar-width:none] sm:inline-flex"
      >
        {indicator ? (
          <span
            aria-hidden
            className="absolute inset-y-1.5 rounded-full bg-gradient-to-br from-ember via-fire to-blaze shadow-[0_0_30px_rgba(255,107,0,0.55)] transition-all duration-500 ease-[cubic-bezier(0.34,1.56,0.64,1)]"
            style={{ left: indicator.left, width: indicator.width }}
          />
        ) : null}
        {tabs.map((item) => (
          <button
            key={item.id}
            type="button"
            role="tab"
            data-tab={item.id}
            aria-selected={tab === item.id}
            onClick={() => setHash({ tab: item.id === "advisor" ? null : item.id }, true)}
            className={`relative z-10 flex shrink-0 items-baseline gap-2 rounded-full px-4 py-2.5 text-sm font-bold transition-colors duration-300 sm:px-5 ${
              tab === item.id ? "text-black" : "text-white/65 hover:text-white"
            }`}
          >
            {item.label}
            <span className={`hidden font-tech text-[9px] tracking-[0.2em] sm:inline ${tab === item.id ? "text-black/55" : "text-white/30"}`}>
              {item.en.toUpperCase()}
            </span>
          </button>
        ))}
      </div>
    </div>
  );
}

function StagePanel({ target, shown }: { target: StageTarget; shown: StageShow }) {
  const credit = shown.real?.asset.credit;
  return (
    <div className="lab-stage surface relative h-[300px] overflow-hidden rounded-[2rem] sm:h-[440px] lg:h-full">
      <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_50%_100%,rgba(255,107,0,0.16),transparent_60%)]" />
      <div className="lab-scanlines pointer-events-none absolute inset-0" />
      <BikeStage target={target} className="absolute inset-0" />

      {/* HUD */}
      <div className="pointer-events-none absolute inset-x-0 top-0 flex items-start justify-between gap-4 p-5">
        <div key={shown.title} className="hud-in min-w-0">
          <p className="hud text-[10px] text-fire">{target.lit ? "Match found" : "Scanning"}</p>
          <p className="mt-2 truncate text-lg font-black sm:text-2xl">{shown.title}</p>
          {shown.sub ? <p className="mt-1 text-xs text-white/55">{shown.sub}</p> : null}
        </div>
        <span className="hud flex shrink-0 items-center gap-2 rounded-full border border-white/10 bg-black/30 px-3 py-1.5 text-[9px] text-white/60">
          <span className={`h-1.5 w-1.5 rounded-full ${target.lit ? "bg-emerald-400 shadow-[0_0_8px_#34d399]" : "bg-fire animate-[pulse-dot_1.6s_ease-in-out_infinite]"}`} />
          {shown.real ? (shown.real.asset.kind === "glb" ? "Real 3D" : "Photo 3D") : "Live 3D"}
        </span>
      </div>

      {credit ? (
        <p
          key={`${shown.title}-credit`}
          dir="ltr"
          className={`hud-in absolute left-4 z-10 text-[9px] leading-relaxed text-white/40 ${shown.specs ? "bottom-[4.25rem]" : "bottom-4"}`}
        >
          Photo:{" "}
          <a href={credit.url} target="_blank" rel="noopener noreferrer nofollow" className="underline decoration-white/20 hover:text-white/70">
            {credit.author} / {credit.source}
          </a>{" "}
          ·{" "}
          <a href={credit.licenseUrl} target="_blank" rel="noopener noreferrer nofollow" className="underline decoration-white/20 hover:text-white/70">
            {credit.license}
          </a>{" "}
          · {shown.real?.asset.kind === "relief" ? "cut out & raised into 3D" : "3D model"}
        </p>
      ) : null}

      {shown.specs ? (
        <ul key={`${shown.title}-specs`} className="pointer-events-none absolute inset-x-0 bottom-0 grid grid-cols-4 gap-px border-t border-white/5 bg-black/30 backdrop-blur-md">
          {shown.specs.map((spec, index) => (
            <li key={spec.label} className="hud-in px-3 py-3 text-center" style={{ "--d": `${index * 80}ms` } as React.CSSProperties}>
              <p className="text-[10px] text-white/45">{spec.label}</p>
              <p className="mt-1 text-xs font-bold sm:text-sm">{spec.value}</p>
            </li>
          ))}
        </ul>
      ) : (
        <p className="hud pointer-events-none absolute inset-x-0 bottom-4 text-center text-[9px] text-white/35">← بکش تا بچرخد →</p>
      )}

      {/* Corner brackets */}
      <span className="lab-corner right-3 top-3 border-r border-t" aria-hidden />
      <span className="lab-corner left-3 top-3 border-l border-t" aria-hidden />
      <span className="lab-corner bottom-3 right-3 border-b border-r" aria-hidden />
      <span className="lab-corner bottom-3 left-3 border-b border-l" aria-hidden />
    </div>
  );
}

function PanelLoading() {
  return (
    <div className="flex min-h-[40vh] items-center justify-center">
      <span className="spin-ring h-10 w-10" />
    </div>
  );
}
