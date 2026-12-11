"use client";

import { createContext, useContext, useEffect, useId, useMemo, useRef, useState } from "react";

import { ChevronIcon, SearchIcon } from "@/components/icons";
import { formatNumber, normalizeSearch } from "@/lib/format";
import { models, priceLabel, segmentLabels, type MotoModel, type Segment, type Silhouette } from "@/lib/moto/models";
import { realAssetFor, type RealAsset } from "@/lib/moto/real3d";

/* ───────────── Stage context: any tab can put a bike on the 3D turntable ───────────── */

export type StageShow = {
  silhouette: Silhouette;
  color: string;
  title: string;
  sub?: string;
  specs?: { label: string; value: string }[];
  /** A real photo relief or 3D model of this exact bike, when one exists. */
  real?: { id: string; asset: RealAsset };
};

export type StageControl = {
  show: (bike: StageShow, options?: { lit?: boolean; scan?: boolean }) => void;
};

export const StageContext = createContext<StageControl>({ show: () => {} });

export function useStage() {
  return useContext(StageContext);
}

export function stageFor(model: MotoModel): StageShow {
  const asset = realAssetFor(model.id);
  return {
    real: asset ? { id: model.id, asset } : undefined,
    silhouette: model.silhouette,
    color: model.color,
    title: model.nameFa,
    sub: `${segmentLabels[model.segment]} · ${model.brandEn}`,
    specs: keySpecs(model),
  };
}

export function keySpecs(model: MotoModel) {
  const electric = model.segment === "electric";
  return [
    electric
      ? { label: "توان", value: `${formatNumber(model.watts ?? 0)} وات` }
      : { label: "حجم", value: `${formatNumber(model.cc)} سی‌سی` },
    { label: "قدرت", value: `${formatNumber(model.hp)} اسب` },
    { label: "وزن", value: `${formatNumber(model.weightKg)} کیلو` },
    electric
      ? { label: "برد", value: `${formatNumber(model.rangeKm ?? 0)} کیلومتر` }
      : { label: "مصرف", value: `${formatNumber(model.fuelL100)} لیتر` },
  ];
}

/* ───────────── Small pieces ───────────── */

export function useCountUp(value: number, duration = 700) {
  const [shown, setShown] = useState(value);
  const from = useRef(value);
  useEffect(() => {
    const start = performance.now();
    const origin = from.current;
    let raf = 0;
    const tick = (now: number) => {
      const t = Math.min(1, (now - start) / duration);
      const eased = 1 - Math.pow(1 - t, 3);
      const next = origin + (value - origin) * eased;
      setShown(next);
      if (t < 1) raf = requestAnimationFrame(tick);
      else from.current = value;
    };
    raf = requestAnimationFrame(tick);
    return () => {
      cancelAnimationFrame(raf);
      from.current = value;
    };
  }, [value, duration]);
  return shown;
}

export function CountUp({ value, className = "" }: { value: number; className?: string }) {
  const shown = useCountUp(value);
  return <span className={`tabular-nums ${className}`}>{formatNumber(Math.round(shown))}</span>;
}

export function MatchRing({ value, size = 64, stroke = 5 }: { value: number; size?: number; stroke?: number }) {
  const radius = (size - stroke) / 2;
  const length = 2 * Math.PI * radius;
  const [drawn, setDrawn] = useState(0);
  useEffect(() => {
    const raf = requestAnimationFrame(() => setDrawn(value));
    return () => cancelAnimationFrame(raf);
  }, [value]);
  const gradient = useId();
  return (
    <span className="relative inline-flex shrink-0 items-center justify-center" style={{ width: size, height: size }}>
      <svg width={size} height={size} className="-rotate-90" aria-hidden>
        <defs>
          <linearGradient id={gradient} x1="0" x2="1" y1="0" y2="1">
            <stop offset="0" stopColor="#ffc066" />
            <stop offset="0.5" stopColor="#ff6b00" />
            <stop offset="1" stopColor="#ff3d00" />
          </linearGradient>
        </defs>
        <circle cx={size / 2} cy={size / 2} r={radius} fill="none" stroke="rgb(255 255 255 / 0.08)" strokeWidth={stroke} />
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          fill="none"
          stroke={`url(#${gradient})`}
          strokeWidth={stroke}
          strokeLinecap="round"
          strokeDasharray={length}
          strokeDashoffset={length * (1 - drawn / 100)}
          className="transition-[stroke-dashoffset] duration-[1400ms] ease-[cubic-bezier(0.16,1,0.3,1)]"
        />
      </svg>
      <span className="absolute font-tech text-sm font-bold">
        <CountUp value={drawn} />
        <span className="text-[10px] text-mute">٪</span>
      </span>
    </span>
  );
}

export function PriceBadge({ model }: { model: MotoModel }) {
  return (
    <span className="inline-flex flex-wrap items-center gap-2">
      <span className="font-bold text-white">{priceLabel(model)} تومان</span>
      <span
        className={`rounded-full px-2 py-0.5 text-[10px] ${
          model.priceSource === "report" ? "bg-emerald-500/10 text-emerald-300" : "bg-amber-500/10 text-amber-300"
        }`}
        title={model.priceSource === "report" ? "از گزارش‌های قیمت بازار" : "تخمینی؛ باید با بازار چک شود"}
      >
        {model.priceSource === "report" ? "قیمت بازار" : "تخمینی"}
      </span>
    </span>
  );
}

export function Dots({ value, max = 5, label }: { value: number; max?: number; label: string }) {
  return (
    <span className="inline-flex items-center gap-1" role="img" aria-label={`${label}: ${value} از ${max}`}>
      {Array.from({ length: max }).map((_, index) => (
        <span
          key={index}
          className={`h-1.5 w-3.5 rounded-full transition-colors duration-500 ${index < value ? "bg-fire shadow-[0_0_8px_rgba(255,107,0,0.6)]" : "bg-white/10"}`}
        />
      ))}
    </span>
  );
}

/* ───────────── Model picker ───────────── */

const segments = Object.keys(segmentLabels) as Segment[];

export function ModelPicker({
  value,
  onChange,
  placeholder = "مدل موتور را انتخاب کن",
  exclude = [],
}: {
  value: string | null;
  onChange: (id: string) => void;
  placeholder?: string;
  exclude?: string[];
}) {
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState("");
  const [segment, setSegment] = useState<Segment | null>(null);
  const rootRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const listId = useId();
  const current = models.find((model) => model.id === value) ?? null;

  const list = useMemo(() => {
    const needle = normalizeSearch(query);
    return models.filter((model) => {
      if (exclude.includes(model.id)) return false;
      if (segment && model.segment !== segment) return false;
      if (!needle) return true;
      return normalizeSearch(`${model.nameFa} ${model.nameEn} ${model.brandFa} ${model.brandEn}`).includes(needle);
    });
  }, [query, segment, exclude]);

  useEffect(() => {
    if (!open) return;
    inputRef.current?.focus();
    const onDown = (event: PointerEvent) => {
      if (!rootRef.current?.contains(event.target as Node)) setOpen(false);
    };
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") setOpen(false);
    };
    document.addEventListener("pointerdown", onDown);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("pointerdown", onDown);
      document.removeEventListener("keydown", onKey);
    };
  }, [open]);

  return (
    <div ref={rootRef} className="relative">
      <button
        type="button"
        onClick={() => setOpen((state) => !state)}
        aria-expanded={open}
        aria-controls={listId}
        className="flex w-full items-center gap-3 rounded-2xl border border-white/10 bg-white/[0.03] px-4 py-3.5 text-start transition hover:border-fire/50"
      >
        {current ? (
          <>
            <span className="h-3 w-3 shrink-0 rounded-full ring-2 ring-white/10" style={{ background: current.color }} />
            <span className="flex-1">
              <span className="block text-sm font-bold">{current.nameFa}</span>
              <span className="block text-[11px] text-mute">{segmentLabels[current.segment]}</span>
            </span>
          </>
        ) : (
          <span className="flex-1 text-sm text-white/50">{placeholder}</span>
        )}
        <ChevronIcon dir="down" size={16} className={`text-white/40 transition ${open ? "rotate-180" : ""}`} />
      </button>

      {open ? (
        <div className="menu-in glass absolute inset-x-0 top-full z-40 mt-2 overflow-hidden rounded-2xl shadow-[0_30px_60px_-20px_rgba(0,0,0,0.9)]">
          <div className="relative border-b border-white/5 p-2">
            <SearchIcon size={16} className="pointer-events-none absolute right-5 top-1/2 -translate-y-1/2 text-white/40" />
            <input
              ref={inputRef}
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              placeholder="جستجو: هوندا، NMAX، دوک…"
              className="w-full rounded-xl bg-white/[0.04] py-2.5 pe-3 ps-9 text-sm outline-none placeholder:text-white/35 focus:bg-white/[0.07]"
            />
          </div>
          <div className="flex gap-1.5 overflow-x-auto border-b border-white/5 p-2 [scrollbar-width:none]">
            <button type="button" className="chip shrink-0 px-3 py-1.5 text-xs" aria-current={segment === null} onClick={() => setSegment(null)}>
              همه
            </button>
            {segments.map((item) => (
              <button
                key={item}
                type="button"
                className="chip shrink-0 px-3 py-1.5 text-xs"
                aria-current={segment === item}
                onClick={() => setSegment(item)}
              >
                {segmentLabels[item]}
              </button>
            ))}
          </div>
          <ul id={listId} role="listbox" className="max-h-72 overflow-y-auto p-1.5">
            {list.length === 0 ? <li className="px-3 py-6 text-center text-sm text-mute">موتوری پیدا نشد</li> : null}
            {list.map((model) => (
              <li key={model.id} role="option" aria-selected={model.id === value}>
                <button
                  type="button"
                  onClick={() => {
                    onChange(model.id);
                    setOpen(false);
                    setQuery("");
                  }}
                  className={`flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-start text-sm transition hover:bg-white/5 ${
                    model.id === value ? "bg-fire/10 text-white" : "text-white/80"
                  }`}
                >
                  <span className="h-2.5 w-2.5 shrink-0 rounded-full" style={{ background: model.color }} />
                  <span className="flex-1">{model.nameFa}</span>
                  <span className="font-tech text-[10px] text-dim" dir="ltr">
                    {model.segment === "electric" ? `${model.watts}W` : `${model.cc}cc`}
                  </span>
                </button>
              </li>
            ))}
          </ul>
        </div>
      ) : null}
    </div>
  );
}

export function VerifyNote() {
  return (
    <p className="text-[11px] leading-6 text-white/40">
      مشخصات و قیمت‌ها تقریبی‌اند و از منابع عمومی و گزارش‌های بازار جمع شده‌اند؛ پیش از خرید با نمایندگی چک کنید.
    </p>
  );
}
