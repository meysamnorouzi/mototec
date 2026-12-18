"use client";

import { useEffect, useMemo, useState } from "react";

import { CloseIcon } from "@/components/icons";
import { formatNumber } from "@/lib/format";
import { findModel, originLabels, priceLabel, segmentLabels, type MotoModel } from "@/lib/moto/models";

import { setHash, useHashParams } from "./hash";
import { Dots, ModelPicker, PriceBadge, stageFor, useStage, VerifyNote } from "./shared";

const SLOT_COLORS = ["#ff6b00", "#38bdf8", "#facc15"];

const presets = [
  { label: "اقتصادی‌های شهری", ids: ["honda-125-start", "matin-150", "delta-click-150"] },
  { label: "نیکدهای ۲۰۰ تا ۲۵۰", ids: ["ktm-duke-200", "bajaj-ns200", "qj-srk-250"] },
  { label: "اسکوترهای ژاپنی", ids: ["yamaha-nmax-155", "honda-pcx-160", "yamaha-xmax-250"] },
  { label: "برقی یا بنزینی؟", ids: ["kavir-es2-electric", "kavir-es5-electric", "delta-click-150"] },
  { label: "سفر دونفره", ids: ["benelli-trk-251", "kavir-t2-230", "lifan-v16s"] },
];

type Row = {
  label: string;
  value: (m: MotoModel) => number | string | boolean;
  show?: (m: MotoModel) => string;
  better?: "high" | "low";
  dots?: boolean;
};

const electric = (m: MotoModel) => m.segment === "electric";

const rows: Row[] = [
  { label: "قیمت", value: (m) => m.priceMin, show: (m) => `${priceLabel(m)}`, better: "low" },
  { label: "دسته", value: (m) => segmentLabels[m.segment] },
  { label: "حجم / توان", value: (m) => (electric(m) ? `${formatNumber(m.watts ?? 0)} وات` : `${formatNumber(m.cc)} سی‌سی`) },
  { label: "قدرت (اسب)", value: (m) => m.hp, better: "high" },
  { label: "گشتاور (نیوتن‌متر)", value: (m) => m.torqueNm, better: "high" },
  { label: "حداکثر سرعت (کیلومتر)", value: (m) => m.topSpeed, better: "high" },
  { label: "وزن (کیلو)", value: (m) => m.weightKg, better: "low" },
  { label: "ارتفاع زین (میلی‌متر)", value: (m) => m.seatMm },
  {
    label: "مصرف (لیتر در ۱۰۰ کیلومتر)",
    value: (m) => (electric(m) ? 0 : m.fuelL100),
    show: (m) => (electric(m) ? "برقی" : formatNumber(m.fuelL100)),
    better: "low",
  },
  {
    label: "باک یا برد",
    value: (m) => (electric(m) ? `${formatNumber(m.rangeKm ?? 0)} کیلومتر برد` : `${formatNumber(m.tankL)} لیتر`),
  },
  { label: "ترمز ABS", value: (m) => m.abs },
  { label: "گیربکس", value: (m) => (m.transmission === "auto" ? "اتومات" : "دنده‌ای") },
  {
    label: "خنک‌کاری",
    value: (m) => ({ air: "هوا", oil: "روغن", liquid: "آب", electric: "—" })[m.cooling],
  },
  { label: "سوخت‌رسانی", value: (m) => (electric(m) ? "—" : m.injection ? "انژکتوری" : "کاربراتوری") },
  { label: "ساخت", value: (m) => originLabels[m.origin] },
  { label: "قطعات در بازار", value: (m) => m.parts, better: "high", dots: true },
  { label: "شبکه خدمات", value: (m) => m.service, better: "high", dots: true },
  { label: "فروش دوباره", value: (m) => m.resale, better: "high", dots: true },
  { label: "دوام", value: (m) => m.reliability, better: "high", dots: true },
  { label: "راحتی ترک‌نشین", value: (m) => m.comfort2up, better: "high", dots: true },
  { label: "مناسب مبتدی", value: (m) => m.beginner, better: "high", dots: true },
];

const axes: { label: string; value: (m: MotoModel) => number }[] = [
  { label: "قطعات", value: (m) => m.parts },
  { label: "خدمات", value: (m) => m.service },
  { label: "فروش دوباره", value: (m) => m.resale },
  { label: "دوام", value: (m) => m.reliability },
  { label: "ترک‌نشین", value: (m) => m.comfort2up },
  { label: "مبتدی‌پسند", value: (m) => m.beginner },
  { label: "قدرت", value: (m) => Math.min(5, Math.max(1, (m.hp / 45) * 5)) },
];

export function Compare() {
  const params = useHashParams();
  const ids = useMemo(() => (params.get("cmp") ?? "").split(",").filter((id) => findModel(id)).slice(0, 3), [params]);
  const selected = ids.map((id) => findModel(id)!);
  const [diffOnly, setDiffOnly] = useState(false);
  const { show } = useStage();

  const first = selected[0] ?? null;
  useEffect(() => {
    if (first) show(stageFor(first), { lit: true, scan: true });
  }, [first, show]);

  function setIds(next: string[]) {
    setHash({ cmp: next.join(",") || null });
  }

  return (
    <div className="space-y-6">
      <div className="surface rounded-[2rem] p-5 sm:p-6">
        <p className="hud text-[10px] text-fire">Compare</p>
        <h2 className="mt-2 text-2xl font-black">تا سه موتور را کنار هم بگذار</h2>
        <div className="mt-5 grid gap-3 sm:grid-cols-3">
          {[0, 1, 2].map((slot) => {
            const model = selected[slot] ?? null;
            const canAdd = slot <= selected.length;
            return (
              <div key={slot} className={`relative ${canAdd ? "" : "pointer-events-none opacity-35"}`}>
                <span className="absolute -top-1 right-4 z-10 h-1 w-10 rounded-full" style={{ background: SLOT_COLORS[slot] }} />
                <ModelPicker
                  value={model?.id ?? null}
                  exclude={ids.filter((id) => id !== model?.id)}
                  placeholder={slot === 0 ? "موتور اول" : "افزودن موتور"}
                  align={slot === 2 ? "end" : "start"}
                  onChange={(id) => {
                    const next = [...ids];
                    next[slot] = id;
                    setIds(next.filter(Boolean));
                  }}
                />
                {model ? (
                  <button
                    type="button"
                    onClick={() => setIds(ids.filter((id) => id !== model.id))}
                    className="absolute -left-2 -top-2 z-10 flex h-6 w-6 items-center justify-center rounded-full border border-white/10 bg-iron text-white/50 transition hover:border-fire hover:text-fire"
                    aria-label={`حذف ${model.nameFa}`}
                  >
                    <CloseIcon size={12} />
                  </button>
                ) : null}
              </div>
            );
          })}
        </div>
        <div className="mt-5 flex flex-wrap gap-2">
          <span className="hud self-center text-[10px] text-white/35">پیشنهاد</span>
          {presets.map((preset) => (
            <button key={preset.label} type="button" className="chip px-3 py-1.5 text-xs" onClick={() => setIds(preset.ids)}>
              {preset.label}
            </button>
          ))}
        </div>
      </div>

      {selected.length === 0 ? (
        <div className="surface rounded-[2rem] px-6 py-16 text-center">
          <p className="text-lg font-bold">یک موتور انتخاب کن یا یکی از پیشنهادها را بزن</p>
          <p className="mt-2 text-sm text-mute">نمودار و جدول مقایسه همین‌جا ساخته می‌شود.</p>
        </div>
      ) : (
        <>
          <Radar models={selected} onHover={(model) => show(stageFor(model), { lit: true })} />
          <SpecTable models={selected} diffOnly={diffOnly} onToggle={() => setDiffOnly((value) => !value)} onHover={(model) => show(stageFor(model), { lit: true })} />
          <VerifyNote />
        </>
      )}
    </div>
  );
}

function Radar({ models, onHover }: { models: MotoModel[]; onHover: (model: MotoModel) => void }) {
  const size = 340;
  const center = size / 2;
  const radius = 118;
  const point = (axis: number, value: number) => {
    const angle = (axis / axes.length) * Math.PI * 2 - Math.PI / 2;
    const r = (value / 5) * radius;
    return [center + Math.cos(angle) * r, center + Math.sin(angle) * r] as const;
  };
  const polygon = (model: MotoModel) => axes.map((axis, index) => point(index, axis.value(model)).join(",")).join(" ");

  return (
    <div className="surface grid items-center gap-6 rounded-[2rem] p-5 sm:p-6 md:grid-cols-[1fr_auto]">
      <svg viewBox={`-28 2 ${size + 56} ${size - 4}`} className="mx-auto w-full max-w-[24rem]" role="img" aria-label="نمودار مقایسه امتیازها">
        {[1, 2, 3, 4, 5].map((level) => (
          <polygon
            key={level}
            points={axes.map((_, index) => point(index, level).join(",")).join(" ")}
            fill="none"
            stroke="rgb(255 255 255 / 0.07)"
            strokeDasharray={level === 5 ? undefined : "2 4"}
          />
        ))}
        {axes.map((axis, index) => {
          const [x, y] = point(index, 5);
          const [lx, ly] = point(index, 5.55);
          // Side labels grow away from the chart, so they never sit on a data point.
          const side = lx < center - 8 ? "end" : lx > center + 8 ? "start" : "middle";
          return (
            <g key={axis.label}>
              <line x1={center} y1={center} x2={x} y2={y} stroke="rgb(255 255 255 / 0.06)" />
              <text
                x={lx + (side === "end" ? -4 : side === "start" ? 4 : 0)}
                y={ly + (side === "middle" ? (ly < center ? -6 : 6) : 0)}
                direction="ltr"
                textAnchor={side}
                dominantBaseline="middle"
                className="fill-white/60 text-[13px]"
              >
                {axis.label}
              </text>
            </g>
          );
        })}
        {models.map((model, slot) => (
          <g key={model.id} className="radar-shape" style={{ "--d": `${slot * 160}ms` } as React.CSSProperties} onMouseEnter={() => onHover(model)}>
            <polygon
              points={polygon(model)}
              fill={SLOT_COLORS[slot]}
              fillOpacity={0.12}
              stroke={SLOT_COLORS[slot]}
              strokeWidth={2}
              strokeLinejoin="round"
              style={{ filter: `drop-shadow(0 0 10px ${SLOT_COLORS[slot]}66)` }}
            />
            {axes.map((axis, index) => {
              const [x, y] = point(index, axis.value(model));
              return <circle key={axis.label} cx={x} cy={y} r={3} fill={SLOT_COLORS[slot]} />;
            })}
          </g>
        ))}
      </svg>
      <ul className="space-y-3 md:w-56">
        {models.map((model, slot) => (
          <li key={model.id}>
            <button type="button" onMouseEnter={() => onHover(model)} onFocus={() => onHover(model)} className="w-full rounded-2xl border border-white/5 p-3 text-start transition hover:border-white/20">
              <span className="flex items-center gap-2">
                <span className="h-2.5 w-6 rounded-full" style={{ background: SLOT_COLORS[slot] }} />
                <span className="text-sm font-bold">{model.nameFa}</span>
              </span>
              <span className="mt-2 block text-[11px]">
                <PriceBadge model={model} />
              </span>
            </button>
          </li>
        ))}
      </ul>
    </div>
  );
}

function SpecTable({
  models,
  diffOnly,
  onToggle,
  onHover,
}: {
  models: MotoModel[];
  diffOnly: boolean;
  onToggle: () => void;
  onHover: (model: MotoModel) => void;
}) {
  const visible = rows.filter((row) => {
    if (!diffOnly || models.length < 2) return true;
    const values = models.map((model) => String(row.value(model)));
    return new Set(values).size > 1;
  });

  return (
    <div className="surface overflow-hidden rounded-[2rem]">
      <div className="flex items-center justify-between gap-4 p-5 sm:p-6">
        <p className="hud text-[10px] text-white/40">Spec sheet</p>
        {models.length > 1 ? (
          <button type="button" role="switch" aria-checked={diffOnly} onClick={onToggle} className="flex items-center gap-3 text-xs text-white/70">
            فقط تفاوت‌ها
            <span className={`relative h-6 w-11 rounded-full transition ${diffOnly ? "bg-fire" : "bg-white/10"}`}>
              <span className={`absolute top-1 h-4 w-4 rounded-full bg-white transition-all duration-300 ${diffOnly ? "left-1" : "left-6"}`} />
            </span>
          </button>
        ) : null}
      </div>
      <div className="overflow-x-auto">
        <table className="w-full min-w-[34rem] border-collapse text-sm">
          <thead className="sticky top-0">
            <tr className="border-y border-white/5 bg-black/30">
              <th className="w-40 p-3 text-start text-[11px] font-medium text-white/40">مشخصه</th>
              {models.map((model, slot) => (
                <th key={model.id} className="p-3 text-start" onMouseEnter={() => onHover(model)}>
                  <span className="flex items-center gap-2">
                    <span className="h-2 w-4 rounded-full" style={{ background: SLOT_COLORS[slot] }} />
                    <span className="truncate text-xs font-bold">{model.nameFa}</span>
                  </span>
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {visible.map((row, rowIndex) => {
              const values = models.map((model) => row.value(model));
              const numeric = values.every((value) => typeof value === "number");
              const nums = values as number[];
              const best =
                row.better && numeric && models.length > 1 && new Set(nums).size > 1
                  ? row.better === "high"
                    ? Math.max(...nums)
                    : Math.min(...nums.filter((value) => value > 0 || row.label.startsWith("مصرف")))
                  : null;
              const max = numeric ? Math.max(...nums, 1) : 1;
              const minPositive = numeric ? Math.min(...nums.filter((value) => value > 0), Infinity) : 1;
              // The best value always gets the longest bar, whichever direction is better.
              const fill = (value: number) => (row.better === "low" ? (value > 0 ? minPositive / value : 1) : value / max);
              return (
                <tr key={row.label} className="row-in border-b border-white/5" style={{ "--d": `${rowIndex * 35}ms` } as React.CSSProperties}>
                  <th className="p-3 text-start text-xs font-medium text-white/50">{row.label}</th>
                  {models.map((model, slot) => {
                    const value = values[slot]!;
                    const winner = best !== null && value === best;
                    return (
                      <td key={model.id} className={`p-3 align-middle ${winner ? "text-white" : "text-white/75"}`}>
                        {row.dots && typeof value === "number" ? (
                          <Dots value={value} label={row.label} />
                        ) : typeof value === "boolean" ? (
                          <span className={value ? "text-emerald-400" : "text-white/35"}>{value ? "دارد" : "ندارد"}</span>
                        ) : (
                          <span className="flex flex-col gap-1.5">
                            <span className={`flex flex-wrap items-center gap-x-2 gap-y-1 text-xs leading-5 ${winner ? "font-bold" : ""}`}>
                              <span>{row.show ? row.show(model) : typeof value === "number" ? formatNumber(value) : value}</span>
                              {winner ? <span className="shrink-0 rounded-full bg-fire/15 px-1.5 py-0.5 text-[9px] font-normal leading-none text-fire">برتر</span> : null}
                            </span>
                            {row.better && typeof value === "number" && (value > 0 || row.better === "low") ? (
                              <span className="h-1 w-full max-w-[9rem] overflow-hidden rounded-full bg-white/5">
                                <span
                                  className="bar-grow block h-full rounded-full"
                                  style={{
                                    width: `${fill(value) * 100}%`,
                                    background: SLOT_COLORS[slot],
                                    boxShadow: winner ? `0 0 12px ${SLOT_COLORS[slot]}` : undefined,
                                  }}
                                />
                              </span>
                            ) : null}
                          </span>
                        )}
                      </td>
                    );
                  })}
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
}
