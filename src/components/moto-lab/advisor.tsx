"use client";

import { useEffect, useLayoutEffect, useMemo, useRef } from "react";

import { ArrowIcon, CheckIcon, CloseIcon } from "@/components/icons";
import { formatNumber } from "@/lib/format";
import {
  candidates,
  decodeAnswers,
  encodeAnswers,
  nearMisses,
  nextQuestion,
  optionCount,
  rank,
  remainingEstimate,
  summary,
  type Answers,
  type Question,
  type Ranked,
} from "@/lib/moto/advisor";
import { models, segmentLabels } from "@/lib/moto/models";

import { setHash, useHashParams } from "./hash";
import { CountUp, keySpecs, MatchRing, PriceBadge, stageFor, useStage, VerifyNote } from "./shared";

const EASE = "cubic-bezier(0.16, 1, 0.3, 1)";

export function Advisor() {
  const params = useHashParams();
  const encoded = params.get("a");
  const answers = useMemo(() => decodeAnswers(encoded), [encoded]);
  const early = params.get("done") === "1";

  const question = early ? null : nextQuestion(answers);
  const finished = question === null;
  const pool = useMemo(() => candidates(answers), [answers]);
  const ranked = useMemo(() => rank(answers, pool), [answers, pool]);
  const answeredCount = Object.keys(answers).length;
  const total = answeredCount + (finished ? 0 : remainingEstimate(answers));

  const { show } = useStage();
  const wasFinished = useRef(false);
  // Before the first answer the stage keeps its intro bike.
  const top = answeredCount > 0 ? (ranked[0]?.model ?? null) : null;
  const started = answeredCount > 0;
  useEffect(() => {
    const scan = finished && !wasFinished.current;
    wasFinished.current = finished;
    if (!started) show({ silhouette: "naked", color: "#ff6b00", title: "موتور بعدی تو", sub: `${formatNumber(models.length)} مدل بازار ایران` }, { lit: false });
    else if (top) show(stageFor(top), { lit: finished, scan });
    else show({ silhouette: "naked", color: "#3f3f46", title: "هنوز موتوری نمانده", sub: "یکی از جواب‌ها را آزادتر بگیر" }, { lit: false });
  }, [top, started, finished, show]);

  function answer(questionId: string, optionId: string) {
    setHash({ a: encodeAnswers({ ...answers, [questionId]: optionId }), done: null }, true);
  }
  function drop(questionId: string) {
    const next: Answers = { ...answers };
    delete next[questionId];
    setHash({ a: encodeAnswers(next) || null, done: null }, true);
  }
  function back() {
    const keys = Object.keys(answers);
    const last = keys[keys.length - 1];
    if (last) drop(last);
  }
  function restart() {
    setHash({ a: null, done: null }, true);
  }

  return (
    <div className="space-y-6">
      {finished ? (
        <Results answers={answers} ranked={ranked} onRestart={restart} onDrop={drop} />
      ) : (
        <QuestionCard
          question={question}
          answers={answers}
          step={answeredCount + 1}
          total={Math.max(total, answeredCount + 1)}
          onAnswer={answer}
          onBack={answeredCount > 0 ? back : undefined}
          onFinish={answeredCount >= 2 ? () => setHash({ done: "1" }, true) : undefined}
        />
      )}

      <Funnel ranked={ranked} poolSize={pool.length} />

      {!finished && answeredCount > 0 ? <AnswerChips answers={answers} onDrop={drop} onRestart={restart} /> : null}
    </div>
  );
}

/* ───────────── Question ───────────── */

function QuestionCard({
  question,
  answers,
  step,
  total,
  onAnswer,
  onBack,
  onFinish,
}: {
  question: Question;
  answers: Answers;
  step: number;
  total: number;
  onAnswer: (question: string, option: string) => void;
  onBack?: () => void;
  onFinish?: () => void;
}) {
  const cardRef = useRef<HTMLDivElement>(null);

  useLayoutEffect(() => {
    cardRef.current?.animate(
      [
        { opacity: 0, transform: "perspective(1400px) rotateY(-18deg) translate3d(-36px, 0, 0)", filter: "blur(6px)" },
        { opacity: 1, transform: "none", filter: "blur(0px)" },
      ],
      { duration: 750, easing: EASE },
    );
  }, [question.id]);

  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      if (event.target instanceof HTMLInputElement || event.target instanceof HTMLTextAreaElement) return;
      const digit = Number(toLatin(event.key));
      if (digit >= 1 && digit <= question.options.length) {
        onAnswer(question.id, question.options[digit - 1]!.id);
      } else if (event.key === "Backspace" && onBack) {
        onBack();
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [question, onAnswer, onBack]);

  return (
    <div ref={cardRef} className="surface relative overflow-hidden rounded-[2rem] p-5 sm:p-8">
      <div className="pointer-events-none absolute -left-24 -top-24 h-56 w-56 rounded-full bg-fire/10 blur-3xl" />
      <div className="relative">
        <div className="flex items-center justify-between gap-4">
          <p className="hud text-[10px] text-fire">
            Step {String(step).padStart(2, "0")} / {String(total).padStart(2, "0")}
          </p>
          <ol className="flex gap-1" aria-label={`سؤال ${formatNumber(step)} از حدود ${formatNumber(total)}`}>
            {Array.from({ length: total }).map((_, index) => (
              <li
                key={index}
                className={`h-1 rounded-full transition-all duration-700 ${
                  index < step - 1 ? "w-5 bg-fire" : index === step - 1 ? "w-8 bg-gradient-to-l from-gold to-fire" : "w-3 bg-white/10"
                }`}
              />
            ))}
          </ol>
        </div>

        <h2 className="mt-5 text-2xl font-black leading-snug sm:text-3xl">{question.title}</h2>
        {question.subtitle ? <p className="mt-2 text-sm leading-7 text-mute">{question.subtitle}</p> : null}

        <ul className="mt-6 grid gap-3 sm:grid-cols-2">
          {question.options.map((option, index) => {
            const count = optionCount(question, option, answers);
            return (
              <li key={option.id} className="opt-in" style={{ "--d": `${120 + index * 70}ms` } as React.CSSProperties}>
                <button
                  type="button"
                  data-spot
                  onClick={() => onAnswer(question.id, option.id)}
                  className="lab-option group relative flex h-full w-full items-start gap-4 overflow-hidden rounded-2xl border border-white/10 bg-white/[0.025] p-4 text-start transition duration-300 hover:-translate-y-0.5 hover:border-fire/60 hover:bg-fire/[0.07] focus-visible:border-fire"
                >
                  <span className="mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-lg border border-white/10 font-tech text-xs text-white/50 transition group-hover:border-fire group-hover:bg-fire group-hover:text-black">
                    {index + 1}
                  </span>
                  <span className="min-w-0 flex-1">
                    <span className="block font-bold leading-7">{option.label}</span>
                    {option.hint ? <span className="block text-xs leading-6 text-white/45">{option.hint}</span> : null}
                    <span className={`mt-2 inline-flex items-center gap-1.5 text-[11px] ${count === 0 ? "text-amber-300/80" : "text-white/40"}`}>
                      <span className={`h-1.5 w-1.5 rounded-full ${count === 0 ? "bg-amber-400" : "bg-fire/70"}`} />
                      {count === 0 ? "هیچ موتوری نمی‌ماند" : `${formatNumber(count)} موتور می‌ماند`}
                    </span>
                  </span>
                  <ArrowIcon size={16} className="mt-1 shrink-0 text-fire opacity-0 transition duration-300 group-hover:-translate-x-1 group-hover:opacity-100" />
                </button>
              </li>
            );
          })}
        </ul>

        <div className="mt-6 flex flex-wrap items-center justify-between gap-3 border-t border-white/5 pt-5 text-sm">
          {onBack ? (
            <button type="button" onClick={onBack} className="inline-flex items-center gap-2 text-white/55 transition hover:text-white">
              <ArrowIcon size={14} className="rotate-180" />
              سؤال قبلی
            </button>
          ) : (
            <span className="text-xs text-white/35">با کلیدهای ۱ تا {formatNumber(question.options.length)} هم می‌شود جواب داد.</span>
          )}
          {onFinish ? (
            <button type="button" onClick={onFinish} className="btn btn-ghost px-4 py-2 text-xs">
              همین حالا نتیجه را نشان بده
            </button>
          ) : null}
        </div>
      </div>
    </div>
  );
}

function toLatin(key: string) {
  return key.replace(/[۰-۹]/g, (digit) => String("۰۱۲۳۴۵۶۷۸۹".indexOf(digit)));
}

/* ───────────── Funnel: every model, the ones still in the running float to the top ───────────── */

function Funnel({ ranked, poolSize }: { ranked: Ranked[]; poolSize: number }) {
  const boardRef = useRef<HTMLUListElement>(null);
  const positions = useRef(new Map<string, { x: number; y: number }>());
  const live = new Set(ranked.map((item) => item.model.id));
  const order = [
    ...ranked.map((item) => item.model),
    ...models.filter((model) => !live.has(model.id)).sort((a, b) => a.nameEn.localeCompare(b.nameEn)),
  ];
  const signature = order.map((model) => `${model.id}${live.has(model.id) ? 1 : 0}`).join("|");

  // FLIP: chips glide to their new place when the order changes.
  useLayoutEffect(() => {
    const board = boardRef.current;
    if (!board) return;
    board.querySelectorAll<HTMLElement>("[data-flip]").forEach((item) => {
      const id = item.dataset.flip!;
      const next = { x: item.offsetLeft, y: item.offsetTop };
      const previous = positions.current.get(id);
      if (previous && (previous.x !== next.x || previous.y !== next.y)) {
        item.animate(
          [{ transform: `translate(${previous.x - next.x}px, ${previous.y - next.y}px)` }, { transform: "none" }],
          { duration: 700, easing: EASE },
        );
      }
      positions.current.set(id, next);
    });
  }, [signature]);

  return (
    <div className="surface rounded-[2rem] p-5 sm:p-6">
      <div className="flex items-end justify-between gap-4">
        <div>
          <p className="hud text-[10px] text-white/40">Candidates</p>
          <p className="mt-2 text-sm text-white/70">
            <CountUp value={poolSize} className="font-tech text-3xl font-bold text-white" />
            <span className="ms-2">از {formatNumber(models.length)} موتور هنوز در رقابت‌اند</span>
          </p>
        </div>
        <div className="h-2 w-28 overflow-hidden rounded-full bg-white/5" aria-hidden>
          <div
            className="h-full rounded-full bg-gradient-to-l from-gold via-fire to-blaze transition-[width] duration-700"
            style={{ width: `${(poolSize / models.length) * 100}%` }}
          />
        </div>
      </div>
      <ul ref={boardRef} className="relative mt-5 flex flex-wrap gap-1.5" aria-label="موتورهای باقی‌مانده">
        {order.map((model, index) => {
          const alive = live.has(model.id);
          return (
            <li
              key={model.id}
              data-flip={model.id}
              className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 font-tech text-[11px] transition-[opacity,filter,border-color,background-color] duration-500 ${
                alive
                  ? index < 3 && poolSize > 0
                    ? "border-fire/60 bg-fire/15 text-white shadow-[0_0_20px_-6px_rgba(255,107,0,0.8)]"
                    : "border-white/10 bg-white/[0.04] text-white/80"
                  : "border-transparent text-white/25 line-through opacity-50 grayscale"
              }`}
              dir="ltr"
              title={model.nameFa}
            >
              <span className="h-1.5 w-1.5 rounded-full" style={{ background: alive ? model.color : "#3f3f46" }} />
              {model.nameEn}
            </li>
          );
        })}
      </ul>
    </div>
  );
}

function AnswerChips({ answers, onDrop, onRestart }: { answers: Answers; onDrop: (id: string) => void; onRestart: () => void }) {
  return (
    <div className="flex flex-wrap items-center gap-2">
      <span className="hud text-[10px] text-white/35">جواب‌ها</span>
      {summary(answers).map((item) => (
        <button key={item.id} type="button" onClick={() => onDrop(item.id)} className="chip group gap-2 px-3 py-1.5 text-xs" title="حذف این جواب">
          <span className="text-white/45">{item.question}:</span>
          {item.answer}
          <CloseIcon size={12} className="text-white/30 transition group-hover:text-fire" />
        </button>
      ))}
      <button type="button" onClick={onRestart} className="text-xs text-white/40 underline-offset-4 hover:text-fire hover:underline">
        از اول
      </button>
    </div>
  );
}

/* ───────────── Results ───────────── */

function Results({
  answers,
  ranked,
  onRestart,
  onDrop,
}: {
  answers: Answers;
  ranked: Ranked[];
  onRestart: () => void;
  onDrop: (id: string) => void;
}) {
  const { show } = useStage();
  const podium = ranked.slice(0, 3);
  const rest = ranked.slice(3, 9);
  const misses = ranked.length < 3 ? nearMisses(answers, 3 - Math.min(ranked.length, 2)) : [];

  return (
    <div className="space-y-6">
      <div className="surface relative overflow-hidden rounded-[2rem] p-5 sm:p-8">
        <div className="pointer-events-none absolute inset-x-0 top-0 h-px bg-gradient-to-l from-transparent via-fire to-transparent" />
        <p className="hud text-[10px] text-fire">{ranked.length > 0 ? "Match found" : "No exact match"}</p>
        <h2 className="mt-3 text-2xl font-black sm:text-3xl">
          {ranked.length > 0 ? (
            <>
              <span className="fire-text">{podium[0]!.model.nameFa}</span> بهترین گزینه توست
            </>
          ) : (
            "با این ترکیب، موتوری در فهرست نیست"
          )}
        </h2>
        <p className="mt-2 text-sm leading-7 text-mute">
          {ranked.length > 0
            ? `از ${formatNumber(models.length)} مدل، ${formatNumber(ranked.length)} مدل با جواب‌هایت جور است. سه‌تای اول را ببین؛ روی هر کارت بروی، روی صحنه می‌آید.`
            : "یکی از جواب‌ها را آزادتر بگیر؛ نزدیک‌ترین گزینه‌ها را پایین‌تر گذاشته‌ایم."}
        </p>
        <div className="mt-5 flex flex-wrap gap-2">
          {summary(answers).map((item) => (
            <button key={item.id} type="button" onClick={() => onDrop(item.id)} className="chip group gap-2 px-3 py-1.5 text-xs" title="این جواب را عوض کن">
              <span className="text-white/45">{item.question}:</span>
              {item.answer}
              <CloseIcon size={12} className="text-white/30 transition group-hover:text-fire" />
            </button>
          ))}
        </div>
        <div className="mt-6 flex flex-wrap gap-3">
          {podium.length >= 2 ? (
            <button
              type="button"
              className="btn btn-fire"
              onClick={() => setHash({ tab: "compare", cmp: podium.map((item) => item.model.id).join(",") }, true)}
            >
              مقایسه {podium.length === 3 ? "این سه" : "این دو"}
              <ArrowIcon size={16} className="arrow" />
            </button>
          ) : null}
          <button type="button" className="btn btn-ghost" onClick={onRestart}>
            از اول
          </button>
        </div>
      </div>

      {podium.length > 0 ? (
        <ol className="grid gap-4 sm:grid-cols-2">
          {podium.map((item, index) => (
            <li
              key={item.model.id}
              className={`podium-in ${index === 0 ? "sm:col-span-2" : ""}`}
              style={{ "--d": `${[100, 300, 420][index]}ms` } as React.CSSProperties}
            >
              <ResultCard item={item} place={index + 1} onFocus={() => show(stageFor(item.model), { lit: true })} />
            </li>
          ))}
        </ol>
      ) : null}

      {rest.length > 0 ? (
        <div className="surface rounded-[2rem] p-5 sm:p-6">
          <p className="hud text-[10px] text-white/40">Also fits</p>
          <ul className="mt-4 divide-y divide-white/5">
            {rest.map((item) => (
              <li key={item.model.id}>
                <button
                  type="button"
                  onMouseEnter={() => show(stageFor(item.model), { lit: true })}
                  onFocus={() => show(stageFor(item.model), { lit: true })}
                  onClick={() => setHash({ tab: "compare", cmp: [podium[0]?.model.id, item.model.id].filter(Boolean).join(",") }, true)}
                  className="flex w-full items-center gap-4 py-3 text-start transition hover:text-fire"
                >
                  <span className="h-2.5 w-2.5 shrink-0 rounded-full" style={{ background: item.model.color }} />
                  <span className="min-w-0 flex-1">
                    <span className="block truncate text-sm font-bold">{item.model.nameFa}</span>
                    <span className="block text-[11px] text-white/40">{segmentLabels[item.model.segment]}</span>
                  </span>
                  <span className="h-1.5 w-20 overflow-hidden rounded-full bg-white/5">
                    <span className="block h-full rounded-full bg-fire/70" style={{ width: `${item.match}%` }} />
                  </span>
                  <span className="w-10 text-left font-tech text-xs text-white/60">{formatNumber(item.match)}٪</span>
                </button>
              </li>
            ))}
          </ul>
        </div>
      ) : null}

      {misses.length > 0 ? (
        <div className="surface rounded-[2rem] p-5 sm:p-6">
          <p className="hud text-[10px] text-amber-300/80">Almost</p>
          <h3 className="mt-2 text-lg font-bold">با یک تغییر کوچک، این‌ها هم جور می‌شوند</h3>
          <ul className="mt-4 grid gap-3 sm:grid-cols-2">
            {misses.map((miss) => (
              <li key={miss.model.id}>
                <button
                  type="button"
                  onMouseEnter={() => show(stageFor(miss.model), { lit: false })}
                  onClick={() => show(stageFor(miss.model), { lit: true, scan: true })}
                  className="h-full w-full rounded-2xl border border-dashed border-white/15 p-4 text-start transition hover:border-amber-300/60"
                >
                  <span className="block font-bold">{miss.model.nameFa}</span>
                  <span className="mt-1 block text-xs leading-6 text-amber-200/70">{miss.relax}</span>
                </button>
              </li>
            ))}
          </ul>
        </div>
      ) : null}

      <Tips />
    </div>
  );
}

function ResultCard({ item, place, onFocus }: { item: Ranked; place: number; onFocus: () => void }) {
  const { model } = item;
  const winner = place === 1;
  return (
    <article
      data-tilt="5"
      onMouseEnter={onFocus}
      onFocus={onFocus}
      tabIndex={0}
      className={`spot surface relative flex h-full flex-col overflow-hidden rounded-[1.75rem] p-5 outline-none ${
        winner ? "ring-1 ring-fire/50 shadow-[0_30px_80px_-30px_rgba(255,107,0,0.55)] sm:p-7" : ""
      }`}
    >
      <div className="pointer-events-none absolute inset-x-0 top-0 h-24 opacity-30" style={{ background: `radial-gradient(ellipse at 50% 0%, ${model.color}, transparent 70%)` }} />
      <div className="relative flex items-start justify-between gap-3">
        <div className="min-w-0">
          <p className={`hud text-[10px] ${winner ? "text-fire" : "text-white/40"}`}>#{place} · {segmentLabels[model.segment]}</p>
          <h3 className={`mt-2 font-black ${winner ? "text-2xl leading-10" : "text-lg leading-7"}`}>{model.nameFa}</h3>
          <p className="mt-1 font-tech text-[11px] text-white/40" dir="ltr">
            {model.brandEn} · {model.nameEn}
          </p>
        </div>
        <MatchRing value={item.match} size={winner ? 68 : 58} />
      </div>

      <div className="relative mt-4 text-xs">
        <PriceBadge model={model} />
      </div>

      <dl className="relative mt-4 grid grid-cols-4 gap-2 rounded-2xl bg-black/25 p-3 text-center">
        {keySpecs(model).map((spec) => (
          <div key={spec.label}>
            <dt className="text-[10px] text-white/40">{spec.label}</dt>
            <dd className="mt-1 text-[11px] font-bold">{spec.value}</dd>
          </div>
        ))}
      </dl>

      <ul className="relative mt-4 space-y-2 text-xs leading-6">
        {item.reasons.map((reason) => (
          <li key={reason} className="flex gap-2 text-white/80">
            <CheckIcon size={14} className="mt-1 shrink-0 text-emerald-400" />
            {reason}
          </li>
        ))}
        {item.tradeoffs.slice(0, 2).map((tradeoff) => (
          <li key={tradeoff} className="flex gap-2 text-white/45">
            <span className="mt-0.5 w-3.5 shrink-0 text-center text-amber-300">–</span>
            {tradeoff}
          </li>
        ))}
      </ul>

      <div className="relative mt-auto flex flex-wrap gap-2 pt-5">
        <button type="button" onClick={() => setHash({ tab: "gear", bike: model.id }, true)} className="chip px-3 py-1.5 text-xs">
          گجت و قطعات
        </button>
        <button type="button" onClick={() => setHash({ tab: "owner", bike: model.id }, true)} className="chip px-3 py-1.5 text-xs">
          سرویس‌ها
        </button>
      </div>
    </article>
  );
}

function Tips() {
  const tips = [
    {
      title: "گواهینامه و پلاک",
      text: "برای همه موتورها، حتی برقی‌ها، گواهینامه موتور و پلاک لازم است. بیمه شخص ثالث را هم پیش از اولین حرکت بگیر.",
    },
    {
      title: "اگر دست‌دوم می‌خری",
      text: "سند و پلاک به نام فروشنده باشد، خلافی و شماره موتور و شاسی را استعلام کن، کمپرس و دود اگزوز را ببین و لقی فرمان و زنجیر را چک کن.",
    },
    {
      title: "قیمت امروز",
      text: "بازار موتور هر چند هفته عوض می‌شود. این قیمت‌ها برای مقایسه‌اند؛ پیش از خرید از نمایندگی استعلام بگیر.",
    },
  ];
  return (
    <div className="space-y-4">
      <ul className="grid gap-3 sm:grid-cols-3">
        {tips.map((tip, index) => (
          <li key={tip.title} data-reveal style={{ "--d": `${index * 90}ms` } as React.CSSProperties} className="surface rounded-2xl p-4">
            <p className="text-sm font-bold">{tip.title}</p>
            <p className="mt-2 text-xs leading-6 text-white/55">{tip.text}</p>
          </li>
        ))}
      </ul>
      <VerifyNote />
    </div>
  );
}
