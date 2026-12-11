"use client";

import { useEffect, useLayoutEffect, useMemo, useRef, useState } from "react";

import { ArrowIcon } from "@/components/icons";
import { formatNumber } from "@/lib/format";
import { diagnoses, isDiagnosis, symptomNodes, urgencyLabels, type Diagnosis } from "@/lib/moto/diagnostics";
import { schedules, serviceStatus, type ItemStatus } from "@/lib/moto/maintenance";
import { findModel } from "@/lib/moto/models";

import { setHash, useHashParams } from "./hash";
import { ModelPicker, stageFor, useStage } from "./shared";

const EASE = "cubic-bezier(0.16, 1, 0.3, 1)";

export function Owner() {
  const params = useHashParams();
  const model = findModel(params.get("bike") ?? "");
  const { show } = useStage();

  useEffect(() => {
    if (model) show(stageFor(model), { lit: true, scan: true });
  }, [model, show]);

  return (
    <div className="space-y-6">
      <div className="surface rounded-[2rem] p-5 sm:p-6">
        <p className="hud text-[10px] text-fire">Owners</p>
        <h2 className="mt-2 text-2xl font-black">موتورت را نگه دار، نه تعمیرگاه را</h2>
        <p className="mt-2 text-sm leading-7 text-mute">مدل موتور و کیلومترش را بده تا ببینی چه سرویسی عقب افتاده و چه چیزی نزدیک است.</p>
        <div className="mt-5">
          <ModelPicker value={model?.id ?? null} onChange={(id) => setHash({ bike: id })} placeholder="موتور تو کدام است؟" />
        </div>
      </div>

      {model ? <Maintenance key={model.id} modelId={model.id} /> : null}
      <Doctor />
    </div>
  );
}

/* ───────────── Maintenance ───────────── */

function Maintenance({ modelId }: { modelId: string }) {
  const model = findModel(modelId)!;
  const [odometer, setOdometer] = useState(8200);
  const [lastService, setLastService] = useState(6000);
  const [months, setMonths] = useState(3);
  const items = useMemo(() => serviceStatus(model, odometer, lastService, months), [model, odometer, lastService, months]);
  const overdue = items.filter((item) => item.status === "overdue").length;
  const soon = items.filter((item) => item.status === "soon").length;
  const [all, setAll] = useState(false);
  const visible = all ? items : items.slice(0, Math.max(overdue + soon + 3, 5));
  const hidden = items.length - visible.length;

  return (
    <div className="space-y-4">
      <div className="surface rounded-[2rem] p-5 sm:p-6">
        <div className="flex flex-wrap items-center justify-between gap-6">
          <div>
            <p className="hud text-[10px] text-white/40">Odometer</p>
            <Odometer value={odometer} />
          </div>
          <div className="flex gap-3 text-center">
            <Stat value={overdue} label="عقب افتاده" tone="red" />
            <Stat value={soon} label="نزدیک" tone="amber" />
            <Stat value={items.length - overdue - soon} label="مرتب" tone="green" />
          </div>
        </div>

        <div className="mt-6 grid gap-5 sm:grid-cols-3">
          <Slider label="کیلومتر فعلی" value={odometer} min={0} max={80000} step={100} unit="کیلومتر" onChange={(value) => {
            setOdometer(value);
            if (lastService > value) setLastService(value);
          }} />
          <Slider label="آخرین سرویس کامل در" value={lastService} min={0} max={odometer} step={100} unit="کیلومتر" onChange={setLastService} />
          <Slider label="از آخرین سرویس گذشته" value={months} min={0} max={24} step={1} unit="ماه" onChange={setMonths} />
        </div>
        <p className="mt-4 text-[11px] leading-6 text-white/40">
          برنامه «{schedules[model.serviceFamily].label}». فرض شده هر کاری که در آخرین سرویس کامل موعدش بوده انجام شده است. دفترچه موتور حرف آخر را می‌زند.
        </p>
      </div>

      <ol className="space-y-2.5">
        {visible.map((status, index) => (
          <ServiceRow key={status.item.id} status={status} index={index} />
        ))}
      </ol>
      {hidden > 0 ? (
        <button type="button" onClick={() => setAll(true)} className="btn btn-ghost w-full text-xs">
          {formatNumber(hidden)} مورد مرتب دیگر را هم نشان بده
        </button>
      ) : null}
    </div>
  );
}

function Stat({ value, label, tone }: { value: number; label: string; tone: "red" | "amber" | "green" }) {
  const color = { red: "text-red-400", amber: "text-amber-300", green: "text-emerald-400" }[tone];
  return (
    <div className="min-w-16 rounded-2xl border border-white/5 bg-black/20 px-3 py-2">
      <p className={`font-tech text-2xl font-bold ${color}`}>{formatNumber(value)}</p>
      <p className="text-[10px] text-white/45">{label}</p>
    </div>
  );
}

function ServiceRow({ status, index }: { status: ItemStatus; index: number }) {
  const { item } = status;
  const tone = {
    overdue: { bar: "bg-red-500", text: "text-red-300", label: "عقب افتاده", ring: "lab-overdue border-red-500/40" },
    soon: { bar: "bg-amber-400", text: "text-amber-200", label: "نزدیک", ring: "border-amber-400/30" },
    ok: { bar: "bg-emerald-400", text: "text-emerald-300", label: "مرتب", ring: "border-white/5" },
  }[status.status];

  const when: string[] = [];
  if (status.kmLeft !== null) {
    when.push(status.kmLeft <= 0 ? `${formatNumber(-status.kmLeft)} کیلومتر گذشته` : `${formatNumber(status.kmLeft)} کیلومتر مانده`);
  }
  if (status.monthsLeft !== null) {
    when.push(status.monthsLeft <= 0 ? `${formatNumber(-status.monthsLeft)} ماه گذشته` : `${formatNumber(status.monthsLeft)} ماه مانده`);
  }

  return (
    <li className={`row-in surface rounded-2xl border p-4 ${tone.ring}`} style={{ "--d": `${Math.min(index, 12) * 40}ms` } as React.CSSProperties}>
      <div className="flex items-start justify-between gap-4">
        <div className="min-w-0">
          <p className="text-sm font-bold">{item.label}</p>
          <p className="mt-1 text-[11px] text-white/45">
            هر {item.everyKm ? `${formatNumber(item.everyKm)} کیلومتر` : ""}
            {item.everyKm && item.everyMonths ? " یا " : ""}
            {item.everyMonths ? `${formatNumber(item.everyMonths)} ماه` : ""}
            {item.note ? ` · ${item.note}` : ""}
          </p>
        </div>
        <div className="shrink-0 text-left">
          <span className={`text-[11px] font-bold ${tone.text}`}>{tone.label}</span>
          <p className="mt-1 text-[10px] text-white/40">{when.join(" · ")}</p>
        </div>
      </div>
      <div className="mt-3 h-1 overflow-hidden rounded-full bg-white/5">
        <div className={`bar-grow h-full rounded-full ${tone.bar}`} style={{ width: `${Math.max(4, status.wear * 100)}%` }} />
      </div>
      {item.gear ? (
        <a href={`/shop/${item.gear}/`} className="mt-3 inline-flex items-center gap-1.5 text-[11px] text-fire hover:underline">
          ابزار مناسب در فروشگاه
          <ArrowIcon size={12} />
        </a>
      ) : null}
    </li>
  );
}

function Slider({
  label,
  value,
  min,
  max,
  step,
  unit,
  onChange,
}: {
  label: string;
  value: number;
  min: number;
  max: number;
  step: number;
  unit: string;
  onChange: (value: number) => void;
}) {
  const percent = max > min ? ((value - min) / (max - min)) * 100 : 0;
  return (
    <label className="block">
      <span className="flex items-baseline justify-between gap-2 text-xs">
        <span className="text-white/55">{label}</span>
        <span className="font-bold">
          {formatNumber(value)} <span className="text-[10px] font-normal text-white/40">{unit}</span>
        </span>
      </span>
      <input
        type="range"
        min={min}
        max={max}
        step={step}
        value={value}
        onChange={(event) => onChange(Number(event.target.value))}
        className="lab-range mt-3 w-full"
        style={{ "--p": `${percent}%` } as React.CSSProperties}
        dir="ltr"
      />
    </label>
  );
}

function Odometer({ value }: { value: number }) {
  const digits = String(Math.min(999999, Math.max(0, Math.round(value)))).padStart(6, "0").split("");
  return (
    <div className="mt-2 flex items-center gap-1" dir="ltr" aria-label={`${formatNumber(value)} کیلومتر`}>
      {digits.map((digit, index) => (
        <span key={index} className="relative h-11 w-8 overflow-hidden rounded-md border border-white/10 bg-gradient-to-b from-black via-iron to-black font-tech text-2xl font-bold">
          <span
            className="absolute inset-x-0 top-0 flex flex-col transition-transform duration-700 ease-[cubic-bezier(0.16,1,0.3,1)]"
            style={{ transform: `translateY(-${Number(digit) * 10}%)` }}
          >
            {Array.from({ length: 10 }).map((_, n) => (
              <span key={n} className={`flex h-11 items-center justify-center ${index >= 4 ? "text-fire" : "text-white"}`}>
                {n}
              </span>
            ))}
          </span>
          <span className="pointer-events-none absolute inset-x-0 top-1/2 h-px bg-black/60" />
        </span>
      ))}
      <span className="ms-2 hud text-[10px] text-white/40">KM</span>
    </div>
  );
}

/* ───────────── Symptom doctor ───────────── */

function Doctor() {
  const [path, setPath] = useState<string[]>(["start"]);
  const current = path[path.length - 1]!;
  const diagnosis = isDiagnosis(current) ? diagnoses[current]! : null;
  const node = diagnosis ? null : symptomNodes[current]!;
  const cardRef = useRef<HTMLDivElement>(null);

  useLayoutEffect(() => {
    cardRef.current?.animate(
      [
        { opacity: 0, transform: "translate3d(-24px, 0, 0) scale(0.98)", filter: "blur(4px)" },
        { opacity: 1, transform: "none", filter: "blur(0px)" },
      ],
      { duration: 600, easing: EASE },
    );
  }, [current]);

  return (
    <div className="surface relative overflow-hidden rounded-[2rem] p-5 sm:p-6">
      <div className="pointer-events-none absolute -right-16 -top-16 h-48 w-48 rounded-full bg-fire/10 blur-3xl" />
      <div className="relative flex items-center justify-between gap-4">
        <div>
          <p className="hud text-[10px] text-fire">Moto doctor</p>
          <h2 className="mt-2 text-xl font-black">موتورم چه‌اش شده؟</h2>
        </div>
        {path.length > 1 ? (
          <div className="flex gap-3 text-xs">
            <button type="button" onClick={() => setPath((items) => items.slice(0, -1))} className="text-white/55 hover:text-white">
              قبلی
            </button>
            <button type="button" onClick={() => setPath(["start"])} className="text-white/55 hover:text-fire">
              از اول
            </button>
          </div>
        ) : null}
      </div>

      <div ref={cardRef} className="relative mt-5">
        {node ? (
          <>
            <p className="text-sm font-bold">{node.question}</p>
            <ul className="mt-4 grid gap-2 sm:grid-cols-2">
              {node.options.map((option, index) => (
                <li key={option.label} className="opt-in" style={{ "--d": `${index * 50}ms` } as React.CSSProperties}>
                  <button
                    type="button"
                    onClick={() => setPath((items) => [...items, option.next])}
                    className="flex w-full items-center justify-between gap-3 rounded-xl border border-white/10 bg-white/[0.02] px-4 py-3 text-start text-sm transition hover:border-fire/60 hover:bg-fire/[0.06]"
                  >
                    {option.label}
                    <ArrowIcon size={14} className="shrink-0 text-fire" />
                  </button>
                </li>
              ))}
            </ul>
          </>
        ) : diagnosis ? (
          <DiagnosisCard diagnosis={diagnosis} />
        ) : null}
      </div>
    </div>
  );
}

function DiagnosisCard({ diagnosis }: { diagnosis: Diagnosis }) {
  const tone = {
    red: "from-red-500/25 border-red-500/40 text-red-300",
    amber: "from-amber-400/20 border-amber-400/30 text-amber-200",
    green: "from-emerald-400/15 border-emerald-400/30 text-emerald-300",
  }[diagnosis.urgency];
  return (
    <div className={`rounded-2xl border bg-gradient-to-b to-transparent p-5 ${tone}`}>
      <p className="text-[11px] font-bold">{urgencyLabels[diagnosis.urgency]}</p>
      <h3 className="mt-2 text-lg font-black text-white">{diagnosis.title}</h3>

      <p className="mt-5 text-xs text-white/50">علت‌های محتمل</p>
      <ul className="mt-2 space-y-2.5">
        {diagnosis.causes.map((cause) => (
          <li key={cause.label} className="text-sm text-white/85">
            <span className="flex items-baseline justify-between gap-3">
              {cause.label}
              <span className="font-tech text-xs text-white/50">{formatNumber(Math.round(cause.likelihood * 100))}٪</span>
            </span>
            <span className="mt-1.5 block h-1 overflow-hidden rounded-full bg-white/5">
              <span className="bar-grow block h-full rounded-full bg-gradient-to-l from-gold to-fire" style={{ width: `${cause.likelihood * 100}%` }} />
            </span>
          </li>
        ))}
      </ul>

      <p className="mt-5 text-xs text-white/50">خودت چک کن</p>
      <ul className="mt-2 space-y-1.5 text-sm leading-7 text-white/80">
        {diagnosis.diy.map((step) => (
          <li key={step} className="flex gap-2">
            <span className="mt-2.5 h-1.5 w-1.5 shrink-0 rounded-full bg-fire" />
            {step}
          </li>
        ))}
      </ul>

      <p className="mt-5 text-xs text-white/50">
        اگر رفع نشد: <span className="text-white/85">{diagnosis.workshop}</span>
      </p>

      {diagnosis.gear ? (
        <div className="mt-5 flex flex-wrap gap-2">
          {diagnosis.gear.map((gear) => (
            <a key={gear.slug} href={`/shop/${gear.slug}/`} className="chip px-3 py-1.5 text-xs text-white">
              {gear.label}
              <ArrowIcon size={12} className="text-fire" />
            </a>
          ))}
        </div>
      ) : null}
      <p className="mt-5 text-[11px] leading-6 text-white/35">این حدس اولیه است، نه تشخیص تعمیرگاه. در مشکلات ترمز و خنک‌کاری سوار نشو.</p>
    </div>
  );
}
